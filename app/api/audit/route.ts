import { NextRequest, NextResponse } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { runAudit } from "@/lib/aiAuditPrompt";
import { supabaseAdmin } from "@/lib/supabase";
import { SAMPLE_AUDIT_PAYLOAD } from "@/lib/sampleData";
import { randomBytes } from "crypto";

const MAX_FILE_SIZE = 10 * 1024 * 1024;

async function getUserId(req: NextRequest): Promise<string | null> {
  try {
    const supabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      {
        cookies: {
          getAll() { return req.cookies.getAll(); },
          setAll() {},
        },
      }
    );
    const { data: { user } } = await supabase.auth.getUser();
    return user?.id ?? null;
  } catch { return null; }
}

export async function POST(req: NextRequest) {
  try {
    const userId = await getUserId(req);

    // ----- Guest quota enforcement -----
    if (!userId) {
      const guestCount = parseInt(
        req.cookies.get("guest_audit_count")?.value ?? "0",
        10
      );
      if (guestCount >= 1) {
        return NextResponse.json(
          {
            error: "Guest limit reached",
            message: "Create a free account to get 3 audits/month.",
            code: "GUEST_LIMIT",
          },
          { status: 429 }
        );
      }
    }

    const formData = await req.formData();
    const isSample = formData.get("sample") === "true";

    // ----- Sample mode — return pre-built data -----
    if (isSample) {
      const auditId = randomBytes(8).toString("hex");
      const auditRecord = {
        id: auditId,
        user_id: userId ?? null,
        source: "sample" as const,
        invoice_number: SAMPLE_AUDIT_PAYLOAD.metadata.invoiceNumber,
        supplier_name: SAMPLE_AUDIT_PAYLOAD.metadata.supplierName,
        total_amount: SAMPLE_AUDIT_PAYLOAD.metadata.totalInvoiceAmount,
        currency: SAMPLE_AUDIT_PAYLOAD.metadata.currency,
        critical_count: SAMPLE_AUDIT_PAYLOAD.summary.criticalMismatchCount,
        warning_count: SAMPLE_AUDIT_PAYLOAD.summary.warningCount,
        status: SAMPLE_AUDIT_PAYLOAD.summary.overallStatus,
        invoice_file_url: null,
        packing_file_url: null,
        bol_file_url: null,
        audit_payload: SAMPLE_AUDIT_PAYLOAD,
      };

      if (userId) {
        await supabaseAdmin.from("audits").insert(auditRecord);
      }

      const response = NextResponse.json({ auditId, payload: SAMPLE_AUDIT_PAYLOAD });
      if (!userId) {
        response.cookies.set("guest_audit_count", "1", {
          maxAge: 60 * 60 * 24 * 7,
          httpOnly: true,
          sameSite: "lax",
        });
      }
      return response;
    }

    // ----- Real document upload -----
    const invoiceFile = formData.get("invoice") as File | null;
    const packingFile = formData.get("packing") as File | null;
    const bolFile = formData.get("bol") as File | null;

    if (!invoiceFile || !packingFile) {
      return NextResponse.json(
        { error: "Commercial Invoice and Packing List are required." },
        { status: 400 }
      );
    }

    if (invoiceFile.size > MAX_FILE_SIZE || packingFile.size > MAX_FILE_SIZE) {
      return NextResponse.json(
        { error: "File size exceeds 10 MB limit." },
        { status: 413 }
      );
    }

    // ----- Check free-tier quota for authenticated users -----
    if (userId) {
      const { data: profile } = await supabaseAdmin
        .from("profiles")
        .select("plan_tier, audits_used_this_month")
        .eq("id", userId)
        .single();

      if (profile && profile.plan_tier === "free" && profile.audits_used_this_month >= 3) {
        return NextResponse.json(
          {
            error: "Monthly audit limit reached",
            message: "Upgrade to Pro for unlimited audits.",
            code: "FREE_LIMIT",
          },
          { status: 429 }
        );
      }
    }

    // Convert files to base64
    const invoiceBuffer = Buffer.from(await invoiceFile.arrayBuffer());
    const packingBuffer = Buffer.from(await packingFile.arrayBuffer());
    const invoiceBase64 = invoiceBuffer.toString("base64");
    const packingBase64 = packingBuffer.toString("base64");

    let bolBase64: string | undefined;
    let bolMimeType: string | undefined;
    if (bolFile && bolFile.size > 0) {
      const bolBuffer = Buffer.from(await bolFile.arrayBuffer());
      bolBase64 = bolBuffer.toString("base64");
      bolMimeType = bolFile.type;
    }

    // ----- Run AI audit -----
    const payload = await runAudit(
      invoiceBase64,
      invoiceFile.type,
      packingBase64,
      packingFile.type,
      bolBase64,
      bolMimeType
    );

    // ----- Upload files to Supabase Storage & save audit record -----
    let invoiceUrl: string | null = null;
    let packingUrl: string | null = null;
    let bolUrl: string | null = null;
    const auditId = randomBytes(16).toString("hex");

    if (userId) {
      const bucket = "audit-files";
      const prefix = `${userId}/${auditId}`;

      const uploadFile = async (buffer: Buffer, name: string, mime: string) => {
        const { data } = await supabaseAdmin.storage
          .from(bucket)
          .upload(`${prefix}/${name}`, buffer, { contentType: mime });
        if (!data) return null;
        const { data: urlData } = supabaseAdmin.storage
          .from(bucket)
          .getPublicUrl(`${prefix}/${name}`);
        return urlData.publicUrl;
      };

      invoiceUrl = await uploadFile(invoiceBuffer, "invoice", invoiceFile.type);
      packingUrl = await uploadFile(packingBuffer, "packing", packingFile.type);
      if (bolBase64 && bolFile) {
        const bolBuffer = Buffer.from(await bolFile.arrayBuffer());
        bolUrl = await uploadFile(bolBuffer, "bol", bolFile.type);
      }

      // Save audit to DB
      await supabaseAdmin.from("audits").insert({
        id: auditId,
        user_id: userId,
        source: "web",
        invoice_number: payload.metadata.invoiceNumber,
        supplier_name: payload.metadata.supplierName,
        total_amount: payload.metadata.totalInvoiceAmount,
        currency: payload.metadata.currency,
        critical_count: payload.summary.criticalMismatchCount,
        warning_count: payload.summary.warningCount,
        status: payload.summary.overallStatus,
        invoice_file_url: invoiceUrl,
        packing_file_url: packingUrl,
        bol_file_url: bolUrl,
        audit_payload: payload,
      });

      // Increment monthly counter
      await supabaseAdmin.rpc("increment_audit_count", { user_id: userId });
    }

    const response = NextResponse.json({ auditId, payload });

    // Set guest cookie
    if (!userId) {
      response.cookies.set("guest_audit_count", "1", {
        maxAge: 60 * 60 * 24 * 7,
        httpOnly: true,
        sameSite: "lax",
      });
    }

    return response;
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    console.error("Audit API error:", message);
    return NextResponse.json(
      { error: `Audit failed: ${message}` },
      { status: 500 }
    );
  }
}

// GET /api/audit?id=xxx — fetch a saved audit
export async function GET(req: NextRequest) {
  const userId = await getUserId(req);
  const id = req.nextUrl.searchParams.get("id");

  if (!id) {
    return NextResponse.json({ error: "Missing audit id" }, { status: 400 });
  }

  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { data, error } = await supabaseAdmin
    .from("audits")
    .select("*")
    .eq("id", id)
    .eq("user_id", userId)
    .single();

  if (error || !data) {
    return NextResponse.json({ error: "Audit not found" }, { status: 404 });
  }

  return NextResponse.json(data);
}
