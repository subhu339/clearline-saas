import Link from "next/link";
import Navbar from "@/components/Navbar";

export const metadata = {
  title: "About ClearLine — Why Trade Compliance Matters",
  description: "Learn what ClearLine does, why invoice discrepancies cost importers thousands, and how AI reconciliation fixes it in seconds.",
};

const PROBLEMS = [
  {
    icon: "📦",
    title: "Quantity mismatches go unnoticed",
    body: "Your invoice says 500 units. The packing list says 480. US Customs flags it at the port. Your shipment gets held — sometimes for days.",
  },
  {
    icon: "🔢",
    title: "Wrong HTS codes cause duty overpayments",
    body: "A single wrong digit in a 10-digit Harmonized Tariff Schedule code can mean paying 25% duty instead of 5%. Most teams copy-paste from last year's invoice.",
  },
  {
    icon: "🧮",
    title: "Math errors on invoices trigger audits",
    body: "If line total ≠ quantity × unit price by even a cent, CBP's automated system flags it. Manual line-by-line checking takes hours per shipment.",
  },
  {
    icon: "⚖️",
    title: "Weight discrepancies between BOL and packing list",
    body: "Freight charges, insurance, and customs valuation all depend on weight. A mismatch between your Bill of Lading and Packing List is a compliance violation.",
  },
];

const BENEFITS = [
  {
    metric: "< 15 sec",
    label: "Audit time",
    detail: "vs. 2–4 hours manually per shipment",
  },
  {
    metric: "$4,800",
    label: "Avg penalty avoided",
    detail: "CBP fines for discrepancies start at $1,000+",
  },
  {
    metric: "100%",
    label: "HTS coverage",
    detail: "Every 10-digit code validated on every line item",
  },
  {
    metric: "3-way",
    label: "Document matching",
    detail: "Invoice + Packing List + Bill of Lading simultaneously",
  },
];

const WHO_FOR = [
  {
    role: "Import/Export Managers",
    pain: "Manually cross-checking 3 documents per shipment, every week",
    win: "One click gives you a full audit report with every discrepancy highlighted",
  },
  {
    role: "Freight Forwarders",
    pain: "Chasing suppliers to fix errors after documents are already submitted",
    win: "Catch errors before submission — send clients a clean audit link instantly",
  },
  {
    role: "Customs Brokers",
    pain: "Filing entries with documents that haven't been reconciled",
    win: "Pre-validated documents reduce CBP examination rates and amendment costs",
  },
  {
    role: "SME Importers",
    pain: "No compliance team, learning trade rules from scratch",
    win: "AI explains every discrepancy in plain English — no jargon, no guesswork",
  },
];

const SAVINGS = [
  { item: "CBP examination fee (per hold)", cost: "$1,500–$8,000" },
  { item: "Cargo storage during hold (per day)", cost: "$300–$2,000" },
  { item: "Penalty for HTS misclassification", cost: "$10,000–$250,000" },
  { item: "Customs broker amendment fee", cost: "$200–$800" },
  { item: "Staff time per manual audit (2–4 hrs)", cost: "$80–$320" },
];

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      <Navbar />

      {/* Hero */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-20 pb-16 text-center">
        <div className="inline-flex items-center gap-2 text-xs font-medium text-[#475569] bg-white border border-[#E2E8F0] px-3 py-1.5 rounded-full mb-6">
          <span className="w-1.5 h-1.5 rounded-full bg-[#166534]" />
          AI-powered trade compliance
        </div>
        <h1 className="text-4xl sm:text-5xl font-bold text-[#0F172A] leading-tight tracking-tight">
          Why does your shipment get held at customs?
        </h1>
        <p className="mt-5 text-xl text-[#475569] leading-relaxed max-w-2xl mx-auto">
          In most cases: a quantity mismatch, a wrong HTS code, or a math error on the invoice.
          ClearLine catches all three before the documents ever reach US Customs.
        </p>
        <div className="mt-8 flex flex-wrap gap-3 justify-center">
          <Link
            href="/audit"
            className="inline-flex items-center gap-2 bg-[#0F172A] text-white px-6 py-3 rounded-lg text-sm font-semibold hover:bg-[#1E293B] transition-colors"
          >
            Try it free — no account needed →
          </Link>
        </div>
      </section>

      {/* What is ClearLine */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16 border-t border-[#E2E8F0]">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
          <div>
            <p className="text-xs font-mono text-[#475569] uppercase tracking-widest mb-3">What is ClearLine</p>
            <h2 className="text-3xl font-bold text-[#0F172A] mb-5">
              An AI auditor for your trade documents
            </h2>
            <p className="text-[#475569] leading-relaxed mb-4">
              ClearLine reads your Commercial Invoice, Packing List, and Bill of Lading simultaneously — the same way a customs specialist does, but in under 15 seconds.
            </p>
            <p className="text-[#475569] leading-relaxed mb-4">
              It checks every quantity, verifies every 10-digit HTS code against CBP requirements, recalculates every line total, and cross-references weights between documents.
            </p>
            <p className="text-[#475569] leading-relaxed">
              You get a color-coded report showing exactly what's wrong, why it matters, and what to fix — before you submit anything to customs.
            </p>
          </div>
          <div className="bg-white border border-[#E2E8F0] rounded-xl p-6 space-y-4">
            {[
              { label: "Quantity reconciliation", desc: "Invoice vs Packing List vs BOL" },
              { label: "HTS code validation", desc: "10-digit format + classification check" },
              { label: "Math verification", desc: "qty × unit price = line total" },
              { label: "Weight cross-check", desc: "Packing List gross weight vs BOL" },
              { label: "Incoterms extraction", desc: "FOB, CIF, EXW noted automatically" },
              { label: "Export to Excel / QuickBooks", desc: "3-tab workbook, ready to file" },
            ].map((item) => (
              <div key={item.label} className="flex items-start gap-3">
                <span className="mt-0.5 w-5 h-5 rounded-full bg-[#DCFCE7] text-[#166534] flex items-center justify-center text-xs font-bold flex-shrink-0">✓</span>
                <div>
                  <p className="text-sm font-medium text-[#0F172A]">{item.label}</p>
                  <p className="text-xs text-[#475569]">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Problems */}
      <section className="bg-white border-t border-b border-[#E2E8F0] py-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-mono text-[#475569] uppercase tracking-widest mb-3">The problem</p>
          <h2 className="text-3xl font-bold text-[#0F172A] mb-10">
            What goes wrong — and what it costs you
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            {PROBLEMS.map((p) => (
              <div key={p.title} className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl p-6">
                <span className="text-2xl mb-3 block">{p.icon}</span>
                <h3 className="text-base font-semibold text-[#0F172A] mb-2">{p.title}</h3>
                <p className="text-sm text-[#475569] leading-relaxed">{p.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Cost table */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <p className="text-xs font-mono text-[#475569] uppercase tracking-widest mb-3">Real costs</p>
        <h2 className="text-3xl font-bold text-[#0F172A] mb-8">
          What compliance errors actually cost
        </h2>
        <div className="bg-white border border-[#E2E8F0] rounded-xl overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-[#F8FAFC] border-b border-[#E2E8F0]">
                <th className="text-left text-xs font-medium text-[#475569] uppercase tracking-wide px-5 py-3">Error / Event</th>
                <th className="text-right text-xs font-medium text-[#475569] uppercase tracking-wide px-5 py-3">Typical Cost</th>
              </tr>
            </thead>
            <tbody>
              {SAVINGS.map((row, i) => (
                <tr key={row.item} className={i % 2 === 0 ? "" : "bg-[#F8FAFC]"}>
                  <td className="px-5 py-3.5 text-[#0F172A]">{row.item}</td>
                  <td className="px-5 py-3.5 text-right font-mono font-semibold text-[#991B1B]">{row.cost}</td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="border-t border-[#E2E8F0] bg-[#F8FAFC]">
                <td className="px-5 py-3.5 font-semibold text-[#0F172A]">ClearLine Pro (unlimited audits)</td>
                <td className="px-5 py-3.5 text-right font-mono font-bold text-[#166534]">$49/month</td>
              </tr>
            </tfoot>
          </table>
        </div>
        <p className="mt-4 text-sm text-[#475569]">
          One avoided cargo hold pays for 2–13 years of ClearLine Pro.
        </p>
      </section>

      {/* Metrics */}
      <section className="bg-[#0F172A] py-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            {BENEFITS.map((b) => (
              <div key={b.label}>
                <p className="text-3xl font-bold text-white">{b.metric}</p>
                <p className="mt-1 text-sm font-medium text-[#94A3B8]">{b.label}</p>
                <p className="mt-1 text-xs text-[#475569]">{b.detail}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Who it's for */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16 border-t border-[#E2E8F0]">
        <p className="text-xs font-mono text-[#475569] uppercase tracking-widest mb-3">Who uses ClearLine</p>
        <h2 className="text-3xl font-bold text-[#0F172A] mb-10">Built for everyone in the trade chain</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          {WHO_FOR.map((w) => (
            <div key={w.role} className="bg-white border border-[#E2E8F0] rounded-xl p-6">
              <p className="text-sm font-bold text-[#0F172A] mb-3">{w.role}</p>
              <div className="flex items-start gap-2 mb-2">
                <span className="text-[#991B1B] text-xs font-bold mt-0.5 flex-shrink-0">BEFORE</span>
                <p className="text-sm text-[#475569]">{w.pain}</p>
              </div>
              <div className="flex items-start gap-2">
                <span className="text-[#166534] text-xs font-bold mt-0.5 flex-shrink-0">AFTER</span>
                <p className="text-sm text-[#0F172A]">{w.win}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="bg-white border-t border-[#E2E8F0] py-16">
        <div className="max-w-2xl mx-auto px-4 text-center">
          <h2 className="text-3xl font-bold text-[#0F172A] mb-4">
            Start auditing in 30 seconds
          </h2>
          <p className="text-[#475569] mb-8">
            No account required for your first audit. Upload your documents and see exactly what US Customs would flag — before they do.
          </p>
          <div className="flex flex-wrap gap-3 justify-center">
            <Link
              href="/audit"
              className="inline-flex items-center gap-2 bg-[#0F172A] text-white px-6 py-3 rounded-lg text-sm font-semibold hover:bg-[#1E293B] transition-colors"
            >
              Run Free Audit →
            </Link>
            <Link
              href="/sign-up"
              className="inline-flex items-center gap-2 bg-white text-[#0F172A] border border-[#E2E8F0] px-6 py-3 rounded-lg text-sm font-medium hover:border-[#CBD5E1] transition-colors"
            >
              Create free account
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-[#E2E8F0] py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between text-xs text-[#94A3B8]">
          <span>© 2026 ClearLine. All rights reserved.</span>
          <div className="flex gap-5">
            <Link href="/" className="hover:text-[#475569] transition-colors">Home</Link>
            <a href="#" className="hover:text-[#475569] transition-colors">Privacy</a>
            <a href="mailto:support@clearline.app" className="hover:text-[#475569] transition-colors">Support</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
