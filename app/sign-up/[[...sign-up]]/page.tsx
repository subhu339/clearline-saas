"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { getBrowserClient } from "@/lib/supabase-browser";

export default function SignUpPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [step, setStep] = useState<"form" | "verify">("form");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const supabase = getBrowserClient();
      const { error } = await supabase.auth.signUp({
        email,
        password,
        options: { emailRedirectTo: `${window.location.origin}/audit` },
      });
      if (error) throw error;
      setStep("verify");
    } catch (err: unknown) {
      setError((err as Error).message ?? "Sign up failed");
    } finally {
      setLoading(false);
    }
  };

  if (step === "verify") {
    return (
      <div className="min-h-screen bg-[#F8FAFC] flex flex-col items-center justify-center px-4">
        <Logo />
        <div className="w-full max-w-sm bg-white border border-[#E2E8F0] rounded-xl p-8 text-center">
          <div className="w-12 h-12 bg-[#DCFCE7] rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-6 h-6 text-[#166534]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <h1 className="text-lg font-semibold text-[#0F172A] mb-2">Check your email</h1>
          <p className="text-sm text-[#475569] mb-6">
            We sent a confirmation link to <strong>{email}</strong>. Click it to activate your account, then sign in.
          </p>
          <Link
            href="/sign-in"
            className="w-full inline-block bg-[#0F172A] text-white py-2.5 rounded-lg text-sm font-semibold hover:bg-[#1E293B] transition-colors text-center"
          >
            Go to Sign In →
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col items-center justify-center px-4">
      <Logo />
      <div className="w-full max-w-sm bg-white border border-[#E2E8F0] rounded-xl p-8">
        <h1 className="text-lg font-semibold text-[#0F172A] mb-1">Create account</h1>
        <p className="text-sm text-[#475569] mb-6">Get 3 free audits/month</p>

        {error && (
          <div className="mb-4 bg-[#FEE2E2] border border-[#FECACA] rounded-lg px-3 py-2">
            <p className="text-sm text-[#991B1B]">{error}</p>
          </div>
        )}

        <form onSubmit={handleSignUp} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-[#0F172A] mb-1">Email address</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full border border-[#E2E8F0] rounded-lg px-3 py-2.5 text-sm text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-[#0F172A]"
              placeholder="you@example.com"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-[#0F172A] mb-1">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={6}
              className="w-full border border-[#E2E8F0] rounded-lg px-3 py-2.5 text-sm text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-[#0F172A]"
              placeholder="Min. 6 characters"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[#0F172A] text-white py-2.5 rounded-lg text-sm font-semibold hover:bg-[#1E293B] transition-colors disabled:opacity-60"
          >
            {loading ? "Creating account…" : "Continue →"}
          </button>
        </form>

        <p className="mt-5 text-center text-sm text-[#475569]">
          Already have an account?{" "}
          <Link href="/sign-in" className="text-[#0F172A] font-medium underline">Sign in</Link>
        </p>
      </div>
    </div>
  );
}

function Logo() {
  return (
    <div className="flex items-center gap-2.5 mb-8">
      <svg width="32" height="32" viewBox="0 0 28 28" fill="none">
        <rect width="28" height="28" rx="6" fill="#0F172A" />
        <rect x="6" y="6" width="7" height="7" fill="white" />
        <rect x="15" y="6" width="7" height="7" fill="white" fillOpacity="0.4" />
        <rect x="6" y="15" width="7" height="7" fill="white" fillOpacity="0.4" />
        <rect x="15" y="15" width="7" height="7" fill="white" />
      </svg>
      <span className="text-xl font-semibold text-[#0F172A]">ClearLine</span>
    </div>
  );
}
