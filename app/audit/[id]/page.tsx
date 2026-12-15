"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { getBrowserClient } from "@/lib/supabase-browser";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import PdfSplitViewer from "@/components/PdfSplitViewer";
import ReconciliationTable from "@/components/ReconciliationTable";
import StatusPill from "@/components/StatusPill";
import type { AuditPayload, AuditRecord } from "@/lib/supabase";
import { Download, FileSpreadsheet, Plus } from "lucide-react";

function fmt(n: number, currency = "USD") {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    minimumFractionDigits: 2,
  }).format(n);
}

export default function AuditWorkspacePage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [isSignedIn, setIsSignedIn] = useState(false);

  const [payload, setPayload] = useState<AuditPayload | null>(null);
  const [record, setRecord] = useState<AuditRecord | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Check auth state
    getBrowserClient().auth.getUser().then(({ data }: { data: { user: { id: string; email?: string } | null } }) => {
      setIsSignedIn(!!data.user);
    });
  }, []);

  useEffect(() => {
    // First try sessionStorage (just-completed audit or sample)
    const cached = sessionStorage.getItem(`audit_${id}`);
    if (cached) {
      setPayload(JSON.parse(cached));
      setLoading(false);
      return;
    }

    // Fall back to API (for returning to saved audits)
    if (!isSignedIn) {
      setError("Sign in to view saved audits.");
      setLoading(false);
      return;
    }

    fetch(`/api/audit?id=${id}`)
      .then((r) => r.json())
      .then((data: AuditRecord) => {
        setRecord(data);
        setPayload(data.audit_payload);
      })
      .catch(() => setError("Audit not found."))
      .finally(() => setLoading(false));
  }, [id, isSignedIn]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center">
        <div className="text-center space-y-3">
          <div className="w-8 h-8 border-2 border-[#0F172A] border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-sm text-[#475569]">Loading audit…</p>
        </div>
      </div>
    );
  }

  if (error || !payload) {
    return (
      <div className="min-h-screen bg-[#F8FAFC]">
        <Navbar />
        <div className="max-w-2xl mx-auto px-4 py-20 text-center">
          <p className="text-[#991B1B] font-medium">{error ?? "Audit not found."}</p>
          <Link
            href="/audit"
            className="mt-4 inline-flex items-center gap-2 text-sm font-medium text-[#0F172A] border border-[#E2E8F0] px-4 py-2 rounded-lg hover:bg-[#F8FAFC] transition-colors"
          >
            ← New Audit
          </Link>
        </div>
      </div>
    );
  }

  const { metadata, summary } = payload;

  const handleExport = async (format: "xlsx" | "csv") => {
    if (!isSignedIn) {
      alert("Sign in to export audit results.");
      return;
    }
    window.open(`/api/export?id=${id}&format=${format}`, "_blank");
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col">
      <Navbar />

      {/* Top action header */}
      <div className="bg-white border-b border-[#E2E8F0] sticky top-14 z-30">
        <div className="max-w-[1600px] mx-auto px-4 sm:px-6 py-3 flex flex-wrap items-center gap-3">
          {/* Shipment info */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-3 flex-wrap">
              <span className="font-mono text-sm font-semibold text-[#0F172A]">
                {metadata.invoiceNumber}
              </span>
              <span className="text-[#475569] text-sm">{metadata.supplierName}</span>
              <span className="font-mono text-sm text-[#475569]">
                {fmt(metadata.totalInvoiceAmount, metadata.currency)}
              </span>
              <span className="font-mono text-sm text-[#475569]">
                {metadata.totalPackingGrossWeightKg.toLocaleString()} kg
              </span>
              <StatusPill status={summary.overallStatus} />
              {summary.criticalMismatchCount > 0 && (
                <span className="text-xs text-[#991B1B] font-medium">
                  {summary.criticalMismatchCount} critical · {summary.warningCount} warning
                </span>
              )}
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center gap-2 flex-shrink-0">
            <button
              onClick={() => handleExport("xlsx")}
              className="flex items-center gap-1.5 text-xs font-medium text-[#0F172A] border border-[#E2E8F0] px-3 py-1.5 rounded-md hover:bg-[#F8FAFC] transition-colors"
            >
              <FileSpreadsheet className="w-3.5 h-3.5" />
              Export Excel
            </button>
            <button
              onClick={() => handleExport("csv")}
              className="flex items-center gap-1.5 text-xs font-medium text-[#0F172A] border border-[#E2E8F0] px-3 py-1.5 rounded-md hover:bg-[#F8FAFC] transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              QuickBooks CSV
            </button>
            <button
              onClick={() => router.push("/audit")}
              className="flex items-center gap-1.5 text-xs font-medium text-white bg-[#0F172A] px-3 py-1.5 rounded-md hover:bg-[#1E293B] transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              New Audit
            </button>
          </div>
        </div>
      </div>

      {/* Split-screen workspace */}
      <div className="flex-1 max-w-[1600px] mx-auto w-full px-4 sm:px-6 py-5">
        <div className="flex flex-col lg:flex-row gap-5 h-full" style={{ minHeight: "calc(100vh - 140px)" }}>
          {/* Left pane: 40% — PDF viewer */}
          <div className="w-full lg:w-2/5 flex-shrink-0" style={{ height: "calc(100vh - 160px)" }}>
            <PdfSplitViewer
              invoiceUrl={record?.invoice_file_url ?? null}
              packingUrl={record?.packing_file_url ?? null}
              bolUrl={record?.bol_file_url ?? null}
            />
          </div>

          {/* Right pane: 60% — Reconciliation table */}
          <div className="flex-1 bg-white border border-[#E2E8F0] rounded-lg overflow-hidden">
            <div className="px-5 py-4 border-b border-[#E2E8F0] flex items-center justify-between">
              <h2 className="text-sm font-semibold text-[#0F172A]">
                Line Item Reconciliation
              </h2>
              <div className="flex items-center gap-3 text-xs text-[#475569]">
                <span>
                  Incoterms:{" "}
                  <span className="font-medium text-[#0F172A]">
                    {metadata.incoterms}
                  </span>
                </span>
                <span>
                  Currency:{" "}
                  <span className="font-mono font-medium text-[#0F172A]">
                    {metadata.currency}
                  </span>
                </span>
              </div>
            </div>
            <div className="overflow-y-auto" style={{ maxHeight: "calc(100vh - 220px)" }}>
              <ReconciliationTable payload={payload} />
            </div>
          </div>
        </div>

        {/* Metadata footer */}
        <div className="mt-4 bg-white border border-[#E2E8F0] rounded-lg px-5 py-3">
          <div className="flex flex-wrap gap-6 text-xs">
            {[
              { label: "Invoice Date", value: metadata.invoiceDate },
              { label: "Buyer", value: metadata.buyerName },
              { label: "PL Gross Weight", value: `${metadata.totalPackingGrossWeightKg} kg` },
              {
                label: "BOL Gross Weight",
                value: metadata.bolGrossWeightKg ? `${metadata.bolGrossWeightKg} kg` : "—",
              },
              { label: "Source", value: record?.source?.toUpperCase() ?? "GUEST" },
            ].map(({ label, value }) => (
              <div key={label}>
                <p className="text-[#475569]">{label}</p>
                <p className="font-mono font-medium text-[#0F172A] mt-0.5">{value}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
