import { NextRequest, NextResponse } from "next/server";
import Stripe from "stripe";
import { supabaseAdmin } from "@/lib/supabase";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: "2024-11-20.acacia",
});

export async function POST(req: NextRequest) {
  const body = await req.text();
  const sig = req.headers.get("stripe-signature");

  if (!sig) {
    return NextResponse.json({ error: "Missing signature" }, { status: 400 });
  }

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(
      body,
      sig,
      process.env.STRIPE_WEBHOOK_SECRET!
    );
  } catch (err) {
    console.error("Webhook signature verification failed:", err);
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  const getClerkUserId = async (customerId: string): Promise<string | null> => {
    const { data } = await supabaseAdmin
      .from("profiles")
      .select("id")
      .eq("stripe_customer_id", customerId)
      .single();
    return data?.id ?? null;
  };

  switch (event.type) {
    case "checkout.session.completed": {
      const session = event.data.object as Stripe.Checkout.Session;
      const clerkUserId =
        (session.metadata?.clerk_user_id as string) ||
        (await getClerkUserId(session.customer as string));

      if (clerkUserId) {
        await supabaseAdmin
          .from("profiles")
          .update({
            plan_tier: "pro",
            stripe_subscription_id: session.subscription as string,
          })
          .eq("id", clerkUserId);
      }
      break;
    }

    case "customer.subscription.deleted": {
      const subscription = event.data.object as Stripe.Subscription;
      const clerkUserId = await getClerkUserId(subscription.customer as string);

      if (clerkUserId) {
        await supabaseAdmin
          .from("profiles")
          .update({ plan_tier: "free", stripe_subscription_id: null })
          .eq("id", clerkUserId);
      }
      break;
    }

    case "customer.subscription.updated": {
      const subscription = event.data.object as Stripe.Subscription;
      const clerkUserId = await getClerkUserId(subscription.customer as string);
      const isActive = subscription.status === "active";

      if (clerkUserId) {
        await supabaseAdmin
          .from("profiles")
          .update({ plan_tier: isActive ? "pro" : "free" })
          .eq("id", clerkUserId);
      }
      break;
    }

    default:
      // Ignore unhandled event types
      break;
  }

  return NextResponse.json({ received: true });
}

// Disable Next.js body parsing — Stripe requires the raw body
export const config = {
  api: { bodyParser: false },
};
