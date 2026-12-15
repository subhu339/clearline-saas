import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase";
import { runAudit } from "@/lib/aiAuditPrompt";
// eslint-disable-next-line @typescript-eslint/no-require-imports, @typescript-eslint/no-explicit-any
const nodemailer = require("nodemailer") as any;

// Accepts webhooks from Resend Inbound or Postmark
// Both can send multipart/form-data with attachments as base64

interface InboundEmailPayload {
  // Resend format
  to?: string;
  from?: string;
  subject?: string;
  attachments?: Array<{
    filename: string;
    content: string; // base64
    content_type: string;
  }>;
  // Postmark format
  ToFull?: Array<{ Email: string }>;
  FromFull?: { Email: string };
  Subject?: string;
  Attachments?: Array<{
    Name: string;
    Content: string; // base64
    ContentType: string;
  }>;
}

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: parseInt(process.env.SMTP_PORT ?? "465"),
  secure: true,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as InboundEmailPayload;

    // Normalize Resend vs Postmark formats
    const toEmail = body.to ?? body.ToFull?.[0]?.Email ?? "";
    const fromEmail = body.from ?? body.FromFull?.Email ?? "";

    const attachments = (body.attachments ?? body.Attachments ?? []).map(
      (a) => ({
        filename: "filename" in a ? a.filename : (a as { Name: string }).Name,
        content: "content" in a ? a.content : (a as { Content: string }).Content,
        contentType:
          "content_type" in a
            ? a.content_type
            : (a as { ContentType: string }).ContentType,
      })
    );

    // Extract the alias part before '@'
    const alias = toEmail.split("@")[0];

    // Look up user by inbound_alias
    const { data: profile } = await supabaseAdmin
      .from("profiles")
      .select("id, email, plan_tier")
      .eq("inbound_alias", alias)
      .single();

    if (!profile) {
      console.warn(`No profile found for alias: ${alias}`);
      return NextResponse.json({ ok: false, reason: "unknown_alias" });
    }

    if (profile.plan_tier !== "pro") {
      await transporter.sendMail({
        from: process.env.SMTP_FROM,
        to: fromEmail,
        subject: "ClearLine: Email-to-Audit requires a Pro subscription",
        text: "Your ClearLine account is on the Free plan. Upgrade to Pro at https://clearline.app/settings to use Email-to-Audit automation.",
      });
      return NextResponse.json({ ok: false, reason: "not_pro" });
    }

    // Find invoice and packing list attachments
    const isPdf = (mime: string) =>
      mime === "application/pdf" || mime.startsWith("image/");

    const pdfAttachments = attachments.filter((a) => isPdf(a.contentType));

    if (pdfAttachments.length < 2) {
      await transporter.sendMail({
        from: process.env.SMTP_FROM,
        to: fromEmail,
        subject: "ClearLine: Audit incomplete — missing documents",
        text: "ClearLine needs at least 2 attachments: Commercial Invoice + Packing List. Please re-send your email with both documents attached.",
      });
      return NextResponse.json({ ok: false, reason: "insufficient_attachments" });
    }

    const [invoiceAtt, packingAtt, bolAtt] = pdfAttachments;

    // Run AI audit
    const payload = await runAudit(
      invoiceAtt.content,
      invoiceAtt.contentType,
      packingAtt.content,
      packingAtt.contentType,
      bolAtt?.content,
      bolAtt?.contentType
    );

    // Save audit record
    const { data: auditRecord } = await supabaseAdmin
      .from("audits")
      .insert({
        user_id: profile.id,
        source: "email",
        invoice_number: payload.metadata.invoiceNumber,
        supplier_name: payload.metadata.supplierName,
        total_amount: payload.metadata.totalInvoiceAmount,
        currency: payload.metadata.currency,
        critical_count: payload.summary.criticalMismatchCount,
        warning_count: payload.summary.warningCount,
        status: payload.summary.overallStatus,
        audit_payload: payload,
      })
      .select("id")
      .single();

    const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "https://clearline.app";
    const auditUrl = `${appUrl}/audit/${auditRecord?.id}`;

    const statusEmoji =
      payload.summary.overallStatus === "VERIFIED_MATCH"
        ? "✅"
        : payload.summary.overallStatus === "WARNINGS_ONLY"
        ? "⚠️"
        : "🚨";

    // Send result email
    await transporter.sendMail({
      from: process.env.SMTP_FROM,
      to: fromEmail,
      subject: `${statusEmoji} ClearLine Audit: ${payload.metadata.invoiceNumber} — ${payload.summary.overallStatus}`,
      html: `
        <div style="font-family: Inter, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #0F172A;">ClearLine Audit Complete</h2>
          <p><strong>Invoice:</strong> ${payload.metadata.invoiceNumber}</p>
          <p><strong>Supplier:</strong> ${payload.metadata.supplierName}</p>
          <p><strong>Status:</strong> ${payload.summary.overallStatus}</p>
          <p><strong>Critical Mismatches:</strong> ${payload.summary.criticalMismatchCount}</p>
          <p><strong>Warnings:</strong> ${payload.summary.warningCount}</p>
          <hr style="border: 1px solid #E2E8F0;" />
          <a href="${auditUrl}" style="
            display: inline-block;
            background: #0F172A;
            color: white;
            padding: 12px 24px;
            border-radius: 6px;
            text-decoration: none;
            font-weight: 600;
          ">View Full Audit →</a>
          <p style="color: #475569; font-size: 12px; margin-top: 24px;">
            This audit was triggered by an email forwarded to ${toEmail}
          </p>
        </div>
      `,
    });

    return NextResponse.json({ ok: true, auditId: auditRecord?.id });
  } catch (err) {
    console.error("Email webhook error:", err);
    return NextResponse.json({ error: "Processing failed" }, { status: 500 });
  }
}
