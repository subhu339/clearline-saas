"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { getBrowserClient } from "@/lib/supabase-browser";

export default function SignInPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const supabase = getBrowserClient();
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) throw error;
      router.push("/audit");
      router.refresh();
    } catch (err: unknown) {
      setError((err as Error).message ?? "Sign in failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col items-center justify-center px-4">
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

      <div className="w-full max-w-sm bg-white border border-[#E2E8F0] rounded-xl p-8">
        <h1 className="text-lg font-semibold text-[#0F172A] mb-1">Sign in</h1>
        <p className="text-sm text-[#475569] mb-6">Welcome back</p>

        {error && (
          <div className="mb-4 bg-[#FEE2E2] border border-[#FECACA] rounded-lg px-3 py-2">
            <p className="text-sm text-[#991B1B]">{error}</p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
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
              className="w-full border border-[#E2E8F0] rounded-lg px-3 py-2.5 text-sm text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-[#0F172A]"
              placeholder="Enter your password"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[#0F172A] text-white py-2.5 rounded-lg text-sm font-semibold hover:bg-[#1E293B] transition-colors disabled:opacity-60"
          >
            {loading ? "Signing in…" : "Continue →"}
          </button>
        </form>

        <p className="mt-5 text-center text-sm text-[#475569]">
          Don&apos;t have an account?{" "}
          <Link href="/sign-up" className="text-[#0F172A] font-medium underline">Sign up</Link>
        </p>
      </div>
    </div>
  );
}
