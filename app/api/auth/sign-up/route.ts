import { NextRequest, NextResponse } from "next/server";

// Derives the Frontend API base URL from the publishable key
// pk_test_bmVlZGVkLWdpYmJvbi0yNDk3LmNsZXJrLmFjY291bnRzLmRldiQ
// base64 decode the part after "pk_test_" -> "needed-gibbon-2497.clerk.accounts.dev$"
function getFapiBase(): string {
  const pk = process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY ?? "";
  const raw = pk.replace(/^pk_(test|live)_/, "");
  const decoded = Buffer.from(raw, "base64").toString("utf-8").replace(/\$$/, "");
  return `https://${decoded}`;
}

export async function POST(req: NextRequest) {
  try {
    const { email, password } = await req.json();
    const fapi = getFapiBase();

    // Step 1: Create a sign-up attempt
    const signUpRes = await fetch(`${fapi}/v1/client/sign_ups`, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        email_address: email,
        password,
      }),
      credentials: "include",
    });

    const signUpData = await signUpRes.json();

    if (!signUpRes.ok) {
      const msg =
        signUpData.errors?.[0]?.long_message ??
        signUpData.errors?.[0]?.message ??
        "Sign up failed";
      return NextResponse.json({ error: msg }, { status: 400 });
    }

    const signUpId = signUpData.response?.id;

    // Step 2: Prepare email verification (sends the code)
    const prepRes = await fetch(`${fapi}/v1/client/sign_ups/${signUpId}/prepare_verification`, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ strategy: "email_code" }),
    });

    if (!prepRes.ok) {
      const prepData = await prepRes.json();
      const msg = prepData.errors?.[0]?.message ?? "Could not send verification email";
      return NextResponse.json({ error: msg }, { status: 400 });
    }

    // Store signUpId in a short-lived cookie so verify route can use it
    const response = NextResponse.json({ ok: true });
    response.cookies.set("cl_signup_id", signUpId, {
      httpOnly: true,
      sameSite: "lax",
      maxAge: 60 * 15, // 15 minutes
      path: "/",
    });
    return response;
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
