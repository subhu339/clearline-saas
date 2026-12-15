"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { getBrowserClient } from "@/lib/supabase-browser";
import { clsx } from "clsx";

interface NavbarProps {
  auditCount?: number;
  maxAudits?: number;
  isPro?: boolean;
}

export default function Navbar({ auditCount, maxAudits = 3, isPro = false }: NavbarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [isSignedIn, setIsSignedIn] = useState(false);
  const [userEmail, setUserEmail] = useState("");

  useEffect(() => {
    getBrowserClient().auth.getUser().then(({ data }: { data: { user: { email?: string } | null } }) => {
      setIsSignedIn(!!data.user);
      setUserEmail(data.user?.email ?? "");
    });
  }, []);

  const handleSignOut = async () => {
    await getBrowserClient().auth.signOut();
    router.push("/");
    router.refresh();
  };

  const navLinks = [
    { href: "/about", label: "About" },
    { href: "/#workflow", label: "Workflow" },
    { href: "/#pricing", label: "Pricing" },
    { href: "/history", label: "History" },
  ];

  return (
    <header className="sticky top-0 z-50 bg-white border-b border-[#E2E8F0]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-14">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2.5 text-[#0F172A] no-underline">
            <svg width="28" height="28" viewBox="0 0 28 28" fill="none" aria-hidden="true">
              <rect width="28" height="28" rx="6" fill="#0F172A" />
              <rect x="6" y="6" width="7" height="7" fill="white" />
              <rect x="15" y="6" width="7" height="7" fill="white" fillOpacity="0.4" />
              <rect x="6" y="15" width="7" height="7" fill="white" fillOpacity="0.4" />
              <rect x="15" y="15" width="7" height="7" fill="white" />
            </svg>
            <span className="font-semibold text-[15px] tracking-tight">ClearLine</span>
          </Link>

          {/* Center nav */}
          <nav className="hidden md:flex items-center gap-6">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={clsx(
                  "text-sm transition-colors",
                  pathname === link.href ? "text-[#0F172A] font-medium" : "text-[#475569] hover:text-[#0F172A]"
                )}
              >
                {link.label}
              </Link>
            ))}
          </nav>

          {/* Right side */}
          <div className="flex items-center gap-3">
            {isSignedIn ? (
              <>
                {isPro ? (
                  <span className="hidden sm:flex items-center gap-1 text-xs font-medium text-[#475569] bg-[#F8FAFC] border border-[#E2E8F0] px-2.5 py-1 rounded-full">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#166534] inline-block" />
                    Pro Unlimited
                  </span>
                ) : (
                  auditCount !== undefined && (
                    <span className="hidden sm:flex items-center gap-1 text-xs font-medium text-[#475569] bg-[#F8FAFC] border border-[#E2E8F0] px-2.5 py-1 rounded-full font-mono">
                      {maxAudits - auditCount} of {maxAudits} free audits left
                    </span>
                  )
                )}
                <Link
                  href="/audit"
                  className="hidden sm:inline-flex text-sm font-medium text-white bg-[#0F172A] px-3.5 py-1.5 rounded-md hover:bg-[#1E293B] transition-colors"
                >
                  New Audit
                </Link>
                {/* User avatar + sign out */}
                <div className="relative group">
                  <button className="w-8 h-8 rounded-full bg-[#0F172A] text-white text-xs font-semibold flex items-center justify-center hover:bg-[#1E293B] transition-colors">
                    {userEmail?.[0]?.toUpperCase() ?? "U"}
                  </button>
                  <div className="absolute right-0 top-10 w-48 bg-white border border-[#E2E8F0] rounded-lg shadow-lg py-1 hidden group-hover:block z-50">
                    <div className="px-3 py-2 text-xs text-[#475569] border-b border-[#F1F5F9] truncate">{userEmail}</div>
                    <Link href="/settings" className="block px-3 py-2 text-sm text-[#0F172A] hover:bg-[#F8FAFC]">Settings</Link>
                    <button onClick={handleSignOut} className="w-full text-left px-3 py-2 text-sm text-[#991B1B] hover:bg-[#FEF2F2]">
                      Sign out
                    </button>
                  </div>
                </div>
              </>
            ) : (
              <>
                <Link href="/sign-in" className="text-sm text-[#475569] hover:text-[#0F172A] transition-colors">
                  Sign In
                </Link>
                <Link
                  href="/audit"
                  className="text-sm font-medium text-white bg-[#0F172A] px-3.5 py-1.5 rounded-md hover:bg-[#1E293B] transition-colors"
                >
                  Launch Audit Tool →
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
