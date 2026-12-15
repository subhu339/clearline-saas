import { NextRequest, NextResponse } from "next/server";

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

    // Create a sign-in attempt with email + password
    const signInRes = await fetch(`${fapi}/v1/client/sign_ins`, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        identifier: email,
        password,
        strategy: "password",
      }),
    });

    const signInData = await signInRes.json();

    if (!signInRes.ok) {
      const msg =
        signInData.errors?.[0]?.long_message ??
        signInData.errors?.[0]?.message ??
        "Sign in failed. Check your credentials.";
      return NextResponse.json({ error: msg }, { status: 401 });
    }

    if (signInData.response?.status !== "complete") {
      return NextResponse.json({ error: "Sign in incomplete. Please try again." }, { status: 400 });
    }

    // Forward the __client cookie so the browser session is established
    const clerkSetCookie = signInRes.headers.get("set-cookie");
    const response = NextResponse.json({ ok: true });
    if (clerkSetCookie) {
      response.headers.set("set-cookie", clerkSetCookie);
    }
    return response;
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
