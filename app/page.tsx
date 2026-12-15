import Link from "next/link";
import Navbar from "@/components/Navbar";

// Static preview table data
const PREVIEW_ROWS = [
  {
    sku: "APX-402",
    description: "SS Hydraulic Valves 2-inch",
    hts: "8481.80.9050",
    invQty: 500,
    pkgQty: 480,
    status: "critical" as const,
  },
  {
    sku: "APX-917",
    description: "Pneumatic Actuator Assembly",
    hts: "8412.21",
    invQty: 200,
    pkgQty: 200,
    status: "warning" as const,
  },
  {
    sku: "APX-055",
    description: "Brass Compression Fittings",
    hts: "7412.20.0050",
    invQty: 50,
    pkgQty: 50,
    status: "ok" as const,
  },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      <Navbar />

      {/* ---- Hero ---- */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-20 pb-16">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          {/* Left: editorial */}
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-medium text-[#475569] bg-white border border-[#E2E8F0] px-3 py-1.5 rounded-full mb-6">
              <span className="w-1.5 h-1.5 rounded-full bg-[#166534]" />
              AI-powered · 10-digit HTS verification
            </div>
            <h1 className="text-4xl sm:text-5xl font-bold text-[#0F172A] leading-tight tracking-tight">
              Catch invoice &amp; packing list discrepancies before US Customs does.
            </h1>
            <p className="mt-5 text-lg text-[#475569] leading-relaxed">
              Upload your Commercial Invoice, Packing List, and Bill of Lading.
              ClearLine reconciles quantities, weights, math, and 10-digit HTS codes
              in seconds—and exports clean Excel or QuickBooks files.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/audit"
                className="inline-flex items-center gap-2 bg-[#0F172A] text-white px-5 py-2.5 rounded-lg text-sm font-semibold hover:bg-[#1E293B] transition-colors"
              >
                Run Free Audit (No Signup) →
              </Link>
              <Link
                href="/audit?sample=true"
                className="inline-flex items-center gap-2 bg-white text-[#0F172A] border border-[#E2E8F0] px-5 py-2.5 rounded-lg text-sm font-medium hover:border-[#CBD5E1] transition-colors"
              >
                Load Sample Mismatch Shipment
              </Link>
            </div>
          </div>

          {/* Right: preview table */}
          <div className="bg-white border border-[#E2E8F0] rounded-xl shadow-sm overflow-hidden">
            <div className="px-5 py-4 border-b border-[#E2E8F0] flex items-center justify-between">
              <div>
                <p className="text-xs text-[#475569] font-medium">INV-2026-8841</p>
                <p className="text-sm font-semibold text-[#0F172A]">
                  Shenzhen Apex Industrial
                </p>
              </div>
              <span className="bg-[#FEE2E2] text-[#991B1B] text-xs font-semibold px-2.5 py-0.5 rounded-full">
                1 Critical · 1 Warning
              </span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead>
                  <tr className="bg-[#F8FAFC] border-b border-[#E2E8F0]">
                    {["SKU", "Description", "HTS Code", "Inv Qty", "Pkg Qty", "Status"].map(
                      (h) => (
                        <th
                          key={h}
                          className="text-left font-medium text-[#475569] px-3 py-2 uppercase tracking-wide"
                        >
                          {h}
                        </th>
                      )
                    )}
                  </tr>
                </thead>
                <tbody>
                  {PREVIEW_ROWS.map((row) => (
                    <tr
                      key={row.sku}
                      className={
                        row.status === "critical"
                          ? "bg-[#FEF2F2]"
                          : row.status === "warning"
                          ? "bg-[#FFFBEB]"
                          : ""
                      }
                    >
                      <td className="px-3 py-2.5 font-mono font-medium text-[#0F172A]">
                        {row.sku}
                      </td>
                      <td className="px-3 py-2.5 text-[#475569] max-w-[120px] truncate">
                        {row.description}
                      </td>
                      <td className="px-3 py-2.5 font-mono text-[#0F172A]">
                        {row.hts}
                      </td>
                      <td className="px-3 py-2.5 font-mono text-right">{row.invQty}</td>
                      <td
                        className={
                          row.pkgQty !== row.invQty
                            ? "px-3 py-2.5 font-mono text-right text-[#991B1B] font-semibold"
                            : "px-3 py-2.5 font-mono text-right"
                        }
                      >
                        {row.pkgQty}
                      </td>
                      <td className="px-3 py-2.5">
                        {row.status === "critical" && (
                          <span className="bg-[#FEE2E2] text-[#991B1B] text-xs font-semibold px-2 py-0.5 rounded-full">
                            Critical
                          </span>
                        )}
                        {row.status === "warning" && (
                          <span className="bg-[#FEF3C7] text-[#92400E] text-xs font-semibold px-2 py-0.5 rounded-full">
                            HTS Warning
                          </span>
                        )}
                        {row.status === "ok" && (
                          <span className="bg-[#DCFCE7] text-[#166534] text-xs font-semibold px-2 py-0.5 rounded-full">
                            Verified
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </section>

      {/* ---- Workflow section ---- */}
      <section id="workflow" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 border-t border-[#E2E8F0]">
        <h2 className="text-2xl font-bold text-[#0F172A] mb-10">How it works</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            {
              step: "01",
              title: "Upload Documents",
              body: "Drop your Commercial Invoice, Packing List, and optionally a Bill of Lading. PDF, PNG, or JPG accepted.",
            },
            {
              step: "02",
              title: "AI Reconciliation",
              body: "Gemini 2.5 Flash reads all three documents simultaneously, checking quantities, weights, math, and 10-digit HTS codes.",
            },
            {
              step: "03",
              title: "Export & Resolve",
              body: "Review the split-screen audit with inline discrepancy fixes, then export a 3-tab Excel workbook or QuickBooks CSV.",
            },
          ].map((item) => (
            <div
              key={item.step}
              className="bg-white border border-[#E2E8F0] rounded-xl p-6"
            >
              <p className="text-xs font-mono text-[#475569] mb-3">{item.step}</p>
              <h3 className="text-base font-semibold text-[#0F172A] mb-2">
                {item.title}
              </h3>
              <p className="text-sm text-[#475569] leading-relaxed">{item.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ---- Pricing ---- */}
      <section id="pricing" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 border-t border-[#E2E8F0]">
        <h2 className="text-2xl font-bold text-[#0F172A] mb-10">Pricing</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-2xl">
          {/* Starter */}
          <div className="bg-white border border-[#E2E8F0] rounded-xl p-6">
            <p className="text-sm font-medium text-[#475569]">Starter</p>
            <p className="mt-1 text-3xl font-bold text-[#0F172A]">
              $0
              <span className="text-base font-normal text-[#475569]">/mo</span>
            </p>
            <ul className="mt-5 space-y-2 text-sm text-[#475569]">
              {[
                "3 document audits/month",
                "10-digit HTS verification",
                "Excel export (.xlsx)",
                "Web upload only",
              ].map((f) => (
                <li key={f} className="flex items-center gap-2">
                  <span className="text-[#166534]">✓</span>
                  {f}
                </li>
              ))}
            </ul>
            <Link
              href="/sign-up"
              className="mt-6 block text-center text-sm font-medium text-[#0F172A] border border-[#E2E8F0] px-4 py-2.5 rounded-lg hover:bg-[#F8FAFC] transition-colors"
            >
              Get started free
            </Link>
          </div>

          {/* Pro — highlighted */}
          <div className="bg-[#0F172A] border border-[#0F172A] rounded-xl p-6 relative">
            <div className="absolute top-4 right-4 bg-white text-[#0F172A] text-xs font-semibold px-2.5 py-0.5 rounded-full">
              Most Popular
            </div>
            <p className="text-sm font-medium text-[#94A3B8]">Pro</p>
            <p className="mt-1 text-3xl font-bold text-white">
              $49
              <span className="text-base font-normal text-[#94A3B8]">/mo</span>
            </p>
            <ul className="mt-5 space-y-2 text-sm text-[#CBD5E1]">
              {[
                "Unlimited audits",
                "Email-to-Audit forwarding address",
                "Bill of Lading 3-way matching",
                "QuickBooks CSV export",
                "Permanent audit archive",
                "Team workspace",
              ].map((f) => (
                <li key={f} className="flex items-center gap-2">
                  <span className="text-[#4ADE80]">✓</span>
                  {f}
                </li>
              ))}
            </ul>
            <Link
              href="/sign-up"
              className="mt-6 block text-center text-sm font-semibold text-[#0F172A] bg-white px-4 py-2.5 rounded-lg hover:bg-[#F1F5F9] transition-colors"
            >
              Start Pro trial →
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-[#E2E8F0] py-8 mt-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between text-xs text-[#94A3B8]">
          <span>© 2026 ClearLine. All rights reserved.</span>
          <div className="flex gap-5">
            <a href="#" className="hover:text-[#475569] transition-colors">Privacy</a>
            <a href="#" className="hover:text-[#475569] transition-colors">Terms</a>
            <a href="mailto:support@clearline.app" className="hover:text-[#475569] transition-colors">Support</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
