import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

// Client-side Supabase client (uses anon key, respects RLS)
export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Server-side admin client (bypasses RLS — only use in API routes)
export const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false,
  },
});

// ----- TypeScript Types matching DB schema -----

export type PlanTier = "free" | "pro";
export type AuditSource = "web" | "email" | "sample";
export type AuditStatus =
  | "VERIFIED_MATCH"
  | "WARNINGS_ONLY"
  | "DISCREPANCIES_FOUND"
  | "PROCESSING";

export interface Profile {
  id: string;
  email: string;
  inbound_alias: string;
  plan_tier: PlanTier;
  stripe_customer_id: string | null;
  stripe_subscription_id: string | null;
  audits_used_this_month: number;
  created_at: string;
}

export interface AuditRecord {
  id: string;
  user_id: string | null;
  source: AuditSource;
  invoice_number: string | null;
  supplier_name: string | null;
  total_amount: number | null;
  currency: string;
  critical_count: number;
  warning_count: number;
  status: AuditStatus;
  invoice_file_url: string | null;
  packing_file_url: string | null;
  bol_file_url: string | null;
  audit_payload: AuditPayload;
  created_at: string;
}

// ---- AI Audit Payload Types ----

export interface HtsValidation {
  isValidFormat: boolean;
  suggestedHtsCode: string;
  complianceNote: string;
}

export type LineItemStatus =
  | "VERIFIED_MATCH"
  | "CRITICAL_MISMATCH"
  | "HTS_WARNING"
  | "WEIGHT_WARNING"
  | "MATH_ERROR";

export interface LineItem {
  lineNumber: number;
  sku: string;
  description: string;
  extractedHtsCode: string;
  htsValidation: HtsValidation;
  invoiceQty: number;
  packingListQty: number;
  bolQty: number | null;
  unitPrice: number;
  extractedLineTotal: number;
  calculatedLineTotal: number;
  status: LineItemStatus;
  discrepancyExplanation: string | null;
}

export interface AuditMetadata {
  invoiceNumber: string;
  invoiceDate: string;
  supplierName: string;
  buyerName: string;
  currency: string;
  incoterms: string;
  totalInvoiceAmount: number;
  totalPackingGrossWeightKg: number;
  bolGrossWeightKg: number | null;
}

export interface AuditSummary {
  totalLineItems: number;
  criticalMismatchCount: number;
  warningCount: number;
  overallStatus: AuditStatus;
}

export interface AuditPayload {
  metadata: AuditMetadata;
  summary: AuditSummary;
  lineItems: LineItem[];
}
