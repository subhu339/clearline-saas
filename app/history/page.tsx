import { redirect } from "next/navigation";
import Link from "next/link";
import { getServerUserId, adminClient } from "@/lib/auth";
import Navbar from "@/components/Navbar";
import StatusPill from "@/components/StatusPill";
import type { AuditRecord } from "@/lib/supabase";
import { Download, ExternalLink } from "lucide-react";

function fmt(n: number | null, currency = "USD") {
  if (n === null) return "—";
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    minimumFractionDigits: 2,
  }).format(n);
}

function fmtDate(d: string) {
  return new Date(d).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export default async function HistoryPage() {
  const userId = await getServerUserId();
  if (!userId) redirect("/sign-in");

  const { data: audits } = await adminClient
    .from("audits")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: false })
    .limit(100);

  const records = (audits ?? []) as AuditRecord[];

  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      <Navbar />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold text-[#0F172A]">Audit History</h1>
            <p className="mt-1 text-sm text-[#475569]">
              {records.length} audit{records.length !== 1 ? "s" : ""} on record
            </p>
          </div>
          <Link
            href="/audit"
            className="inline-flex items-center gap-2 bg-[#0F172A] text-white text-sm font-medium px-4 py-2 rounded-lg hover:bg-[#1E293B] transition-colors"
          >
            New Audit →
          </Link>
        </div>

        {records.length === 0 ? (
          <div className="bg-white border border-[#E2E8F0] rounded-xl p-16 text-center">
            <p className="text-[#475569] text-sm">No audits yet.</p>
            <Link
              href="/audit"
              className="mt-4 inline-flex items-center gap-2 bg-[#0F172A] text-white text-sm font-medium px-4 py-2 rounded-lg hover:bg-[#1E293B] transition-colors"
            >
              Run your first audit →
            </Link>
          </div>
        ) : (
          <div className="bg-white border border-[#E2E8F0] rounded-xl overflow-hidden">
            {/* Table */}
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-[#F8FAFC] border-b border-[#E2E8F0]">
                    {[
                      "Date",
                      "Invoice #",
                      "Supplier",
                      "Source",
                      "Total (USD)",
                      "Critical",
                      "Warnings",
                      "Status",
                      "",
                    ].map((h) => (
                      <th
                        key={h}
                        className="text-left text-xs font-medium text-[#475569] uppercase tracking-wide px-4 py-3 whitespace-nowrap"
                      >
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {records.map((audit) => (
                    <tr
                      key={audit.id}
                      className="border-b border-[#F1F5F9] hover:bg-[#F8FAFC] transition-colors"
                    >
                      <td className="px-4 py-3 font-mono text-xs text-[#475569] whitespace-nowrap">
                        {fmtDate(audit.created_at)}
                      </td>
                      <td className="px-4 py-3 font-mono font-medium text-[#0F172A] whitespace-nowrap">
                        {audit.invoice_number ?? "—"}
                      </td>
                      <td className="px-4 py-3 text-[#475569] max-w-[180px] truncate">
                        {audit.supplier_name ?? "—"}
                      </td>
                      <td className="px-4 py-3">
                        <span className="text-xs font-medium text-[#475569] bg-[#F1F5F9] px-2 py-0.5 rounded">
                          {audit.source.toUpperCase()}
                        </span>
                      </td>
                      <td className="px-4 py-3 font-mono text-[#0F172A] whitespace-nowrap">
                        {fmt(audit.total_amount, audit.currency)}
                      </td>
                      <td className="px-4 py-3 font-mono text-center">
                        {audit.critical_count > 0 ? (
                          <span className="font-semibold text-[#991B1B]">
                            {audit.critical_count}
                          </span>
                        ) : (
                          <span className="text-[#94A3B8]">0</span>
                        )}
                      </td>
                      <td className="px-4 py-3 font-mono text-center">
                        {audit.warning_count > 0 ? (
                          <span className="font-semibold text-[#92400E]">
                            {audit.warning_count}
                          </span>
                        ) : (
                          <span className="text-[#94A3B8]">0</span>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <StatusPill status={audit.status} />
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <Link
                            href={`/audit/${audit.id}`}
                            className="flex items-center gap-1 text-xs text-[#475569] hover:text-[#0F172A] transition-colors"
                            title="Open Audit"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                          </Link>
                          <a
                            href={`/api/export?id=${audit.id}&format=xlsx`}
                            className="flex items-center gap-1 text-xs text-[#475569] hover:text-[#0F172A] transition-colors"
                            title="Download .xlsx"
                          >
                            <Download className="w-3.5 h-3.5" />
                          </a>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
