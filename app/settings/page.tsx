import { redirect } from "next/navigation";
import { getServerUserId, adminClient } from "@/lib/auth";
import Navbar from "@/components/Navbar";
import UpgradeButton from "./UpgradeButton";
import type { Profile } from "@/lib/supabase";
import { Copy, Mail, CreditCard, Shield } from "lucide-react";

export default async function SettingsPage({
  searchParams,
}: {
  searchParams: Promise<{ upgrade?: string }>;
}) {
  const userId = await getServerUserId();
  if (!userId) redirect("/sign-in");

  const params = await searchParams;
  const upgradeStatus = params.upgrade;

  const { data: profile } = await adminClient
    .from("profiles")
    .select("*")
    .eq("id", userId)
    .single();

  const p = profile as Profile | null;
  const isPro = p?.plan_tier === "pro";
  const inboundEmail = p?.inbound_alias
    ? `${p.inbound_alias}@inbound.clearline.app`
    : null;

  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      <Navbar isPro={isPro} />

      <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-[#0F172A]">Account & Billing</h1>
          <p className="mt-1 text-sm text-[#475569]">
            Manage your subscription and email forwarding settings.
          </p>
        </div>

        {/* Upgrade success/cancel banners */}
        {upgradeStatus === "success" && (
          <div className="bg-[#DCFCE7] border border-[#BBF7D0] rounded-lg px-4 py-3">
            <p className="text-sm text-[#166534] font-medium">
              ✓ Welcome to Pro! Your subscription is active.
            </p>
          </div>
        )}
        {upgradeStatus === "cancelled" && (
          <div className="bg-[#FEF3C7] border border-[#FDE68A] rounded-lg px-4 py-3">
            <p className="text-sm text-[#92400E]">Upgrade cancelled. No charge was made.</p>
          </div>
        )}

        {/* Subscription card */}
        <div className="bg-white border border-[#E2E8F0] rounded-xl overflow-hidden">
          <div className="px-6 py-4 border-b border-[#E2E8F0] flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] flex items-center justify-center">
              <CreditCard className="w-4 h-4 text-[#475569]" />
            </div>
            <h2 className="text-sm font-semibold text-[#0F172A]">Subscription</h2>
          </div>
          <div className="px-6 py-5 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-[#0F172A]">
                  {isPro ? "Pro Plan" : "Starter Plan (Free)"}
                </p>
                <p className="text-xs text-[#475569] mt-0.5">
                  {isPro
                    ? "Unlimited audits · Email-to-Audit · QuickBooks export"
                    : `${p?.audits_used_this_month ?? 0} of 3 audits used this month`}
                </p>
              </div>
              <span
                className={
                  isPro
                    ? "bg-[#DCFCE7] text-[#166534] text-xs font-semibold px-2.5 py-0.5 rounded-full"
                    : "bg-[#F1F5F9] text-[#475569] text-xs font-semibold px-2.5 py-0.5 rounded-full"
                }
              >
                {isPro ? "Pro" : "Free"}
              </span>
            </div>

            {!isPro && (
              <div className="pt-2">
                <UpgradeButton />
              </div>
            )}

            {isPro && (
              <div className="pt-2">
                <form action="/api/stripe/portal" method="POST">
                  <button
                    type="submit"
                    className="text-sm font-medium text-[#475569] border border-[#E2E8F0] px-4 py-2 rounded-lg hover:bg-[#F8FAFC] transition-colors"
                  >
                    Manage Billing →
                  </button>
                </form>
              </div>
            )}
          </div>
        </div>

        {/* Email-to-Audit card */}
        <div className="bg-white border border-[#E2E8F0] rounded-xl overflow-hidden">
          <div className="px-6 py-4 border-b border-[#E2E8F0] flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] flex items-center justify-center">
              <Mail className="w-4 h-4 text-[#475569]" />
            </div>
            <h2 className="text-sm font-semibold text-[#0F172A]">Email-to-Audit</h2>
            {!isPro && (
              <span className="ml-auto text-xs font-medium text-[#92400E] bg-[#FEF3C7] px-2 py-0.5 rounded-full">
                Pro only
              </span>
            )}
          </div>
          <div className="px-6 py-5 space-y-3">
            {isPro && inboundEmail ? (
              <>
                <p className="text-sm text-[#475569]">
                  Forward supplier emails with PDF attachments to your unique address.
                  ClearLine will automatically run an audit and email you a results link.
                </p>
                <div className="flex items-center gap-2 bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg px-3 py-2.5">
                  <Mail className="w-4 h-4 text-[#475569] flex-shrink-0" />
                  <span className="font-mono text-sm text-[#0F172A] flex-1">
                    {inboundEmail}
                  </span>
                  <button
                    onClick={undefined}
                    className="copy-btn flex items-center gap-1 text-xs text-[#475569] hover:text-[#0F172A] transition-colors"
                    data-email={inboundEmail}
                    title="Copy address"
                  >
                    <Copy className="w-3.5 h-3.5" />
                    Copy
                  </button>
                </div>
                <p className="text-xs text-[#475569]">
                  <strong className="text-[#0F172A]">Setup:</strong> In Gmail, go to
                  Settings → Forwarding → Add a forwarding address and paste the email
                  above. For Outlook, use Rules → Forward to this address.
                </p>
              </>
            ) : (
              <p className="text-sm text-[#475569]">
                Upgrade to Pro to get a dedicated forwarding address and automate
                audit ingestion from your inbox.
              </p>
            )}
          </div>
        </div>

        {/* Security */}
        <div className="bg-white border border-[#E2E8F0] rounded-xl overflow-hidden">
          <div className="px-6 py-4 border-b border-[#E2E8F0] flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] flex items-center justify-center">
              <Shield className="w-4 h-4 text-[#475569]" />
            </div>
            <h2 className="text-sm font-semibold text-[#0F172A]">Security</h2>
          </div>
          <div className="px-6 py-5">
            <p className="text-sm text-[#475569]">
              Account managed via Clerk. Use your Clerk dashboard to change your
              password, manage connected accounts, and view active sessions.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
