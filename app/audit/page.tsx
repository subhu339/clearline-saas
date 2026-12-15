"use client";

import { useState, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { getBrowserClient } from "@/lib/supabase-browser";
import Navbar from "@/components/Navbar";
import DropzoneGrid from "@/components/DropzoneGrid";

function AuditPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isSignedIn, setIsSignedIn] = useState(false);

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [guestLimitReached, setGuestLimitReached] = useState(false);

  useEffect(() => {
    getBrowserClient().auth.getUser().then(({ data }: { data: { user: { id: string } | null } }) => {
      setIsSignedIn(!!data.user);
    });
  }, []);

  // Auto-load sample if ?sample=true
  useEffect(() => {
    if (searchParams.get("sample") === "true") {
      handleLoadSample();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleLoadSample = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const form = new FormData();
      form.append("sample", "true");

      const res = await fetch("/api/audit", { method: "POST", body: form });
      const data = await res.json();

      if (!res.ok) {
        if (data.code === "GUEST_LIMIT") {
          setGuestLimitReached(true);
          return;
        }
        throw new Error(data.error ?? "Failed to load sample");
      }

      sessionStorage.setItem(`audit_${data.auditId}`, JSON.stringify(data.payload));
      router.push(`/audit/${data.auditId}`);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "An error occurred");
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = async (invoice: File, packing: File, bol?: File) => {
    setIsLoading(true);
    setError(null);
    try {
      const form = new FormData();
      form.append("invoice", invoice);
      form.append("packing", packing);
      if (bol) form.append("bol", bol);

      const res = await fetch("/api/audit", { method: "POST", body: form });
      const data = await res.json();

      if (!res.ok) {
        if (data.code === "GUEST_LIMIT") {
          setGuestLimitReached(true);
          return;
        }
        if (data.code === "FREE_LIMIT") {
          setError("Monthly limit reached. Upgrade to Pro for unlimited audits.");
          return;
        }
        throw new Error(data.error ?? "Audit failed");
      }

      sessionStorage.setItem(`audit_${data.auditId}`, JSON.stringify(data.payload));
      router.push(`/audit/${data.auditId}`);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "An error occurred");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      <Navbar />

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        {/* Page header */}
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-[#0F172A]">New Audit</h1>
          <p className="mt-1.5 text-sm text-[#475569]">
            Upload your trade documents. ClearLine will reconcile them against
            US CBP requirements in seconds.
          </p>
        </div>

        {/* Error banner */}
        {error && (
          <div className="mb-6 bg-[#FEE2E2] border border-[#FECACA] rounded-lg px-4 py-3">
            <p className="text-sm text-[#991B1B]">{error}</p>
          </div>
        )}

        {/* Dropzone */}
        <div className="bg-white border border-[#E2E8F0] rounded-xl p-6">
          <DropzoneGrid
            onSubmit={handleSubmit}
            onLoadSample={handleLoadSample}
            isLoading={isLoading}
            guestLimitReached={guestLimitReached}
          />
        </div>

        {/* Guest CTA */}
        {!isSignedIn && (
          <p className="mt-5 text-center text-sm text-[#475569]">
            Running as guest (1 free audit).{" "}
            <a href="/sign-up" className="text-[#0F172A] font-medium underline">
              Create a free account
            </a>{" "}
            to get 3 audits/month and save your history.
          </p>
        )}
      </div>
    </div>
  );
}

export default function AuditPage() {
  return (
    <Suspense>
      <AuditPageContent />
    </Suspense>
  );
}
