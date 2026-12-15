import { NextRequest, NextResponse } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { supabaseAdmin } from "@/lib/supabase";
import { generateAuditWorkbook, generateQuickBooksCSV } from "@/lib/exportExcel";
import type { AuditRecord } from "@/lib/supabase";

async function getUserId(req: NextRequest) {
  try {
    const sb = createServerClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, { cookies: { getAll() { return req.cookies.getAll(); }, setAll() {} } });
    const { data: { user } } = await sb.auth.getUser();
    return user?.id ?? null;
  } catch { return null; }
}

export async function GET(req: NextRequest) {
  const userId = await getUserId(req);
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const id = req.nextUrl.searchParams.get("id");
  const format = req.nextUrl.searchParams.get("format") ?? "xlsx"; // xlsx | csv

  if (!id) {
    return NextResponse.json({ error: "Missing audit id" }, { status: 400 });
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

  const audit = data as AuditRecord;

  if (format === "csv") {
    const csv = generateQuickBooksCSV(audit);
    const filename = `clearline-qb-${audit.invoice_number ?? id}.csv`;
    return new NextResponse(csv, {
      headers: {
        "Content-Type": "text/csv",
        "Content-Disposition": `attachment; filename="${filename}"`,
      },
    });
  }

  // Default: xlsx
  const buffer = generateAuditWorkbook(audit);
  const filename = `clearline-audit-${audit.invoice_number ?? id}.xlsx`;
  return new NextResponse(buffer as unknown as BodyInit, {
    headers: {
      "Content-Type":
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": `attachment; filename="${filename}"`,
    },
  });
}
