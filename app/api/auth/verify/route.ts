import { NextRequest, NextResponse } from "next/server";

function getFapiBase(): string {
  const pk = process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY ?? "";
  const raw = pk.replace(/^pk_(test|live)_/, "");
  const decoded = Buffer.from(raw, "base64").toString("utf-8").replace(/\$$/, "");
  return `https://${decoded}`;
}

export async function POST(req: NextRequest) {
  try {
    const { code } = await req.json();
    const fapi = getFapiBase();
    const signUpId = req.cookies.get("cl_signup_id")?.value;

    if (!signUpId) {
      return NextResponse.json({ error: "Session expired. Please sign up again." }, { status: 400 });
    }

    // Attempt email verification with the code
    const attemptRes = await fetch(
      `${fapi}/v1/client/sign_ups/${signUpId}/attempt_verification`,
      {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({ strategy: "email_code", code }),
      }
    );

    const attemptData = await attemptRes.json();

    if (!attemptRes.ok) {
      const msg =
        attemptData.errors?.[0]?.long_message ??
        attemptData.errors?.[0]?.message ??
        "Invalid verification code";
      return NextResponse.json({ error: msg }, { status: 400 });
    }

    if (attemptData.response?.status !== "complete") {
      return NextResponse.json({ error: "Verification incomplete. Please try again." }, { status: 400 });
    }

    // Forward the __client cookie from Clerk's response so the browser is logged in
    const clerkSetCookie = attemptRes.headers.get("set-cookie");
    const response = NextResponse.json({ ok: true });
    if (clerkSetCookie) {
      response.headers.set("set-cookie", clerkSetCookie);
    }
    response.cookies.delete("cl_signup_id");
    return response;
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
