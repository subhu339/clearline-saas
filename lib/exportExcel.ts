import * as XLSX from "xlsx";
import type { AuditPayload, AuditRecord } from "./supabase";

// ---- Tab 1: Reconciliation Summary ----
function buildSummarySheet(audit: AuditRecord) {
  const p = audit.audit_payload;
  const data = [
    ["ClearLine — Audit Reconciliation Report"],
    [""],
    ["Invoice Number", p.metadata.invoiceNumber],
    ["Invoice Date", p.metadata.invoiceDate],
    ["Supplier", p.metadata.supplierName],
    ["Buyer", p.metadata.buyerName],
    ["Currency", p.metadata.currency],
    ["Incoterms", p.metadata.incoterms],
    ["Total Invoice Amount", p.metadata.totalInvoiceAmount],
    ["Packing List Gross Weight (kg)", p.metadata.totalPackingGrossWeightKg],
    ["BOL Gross Weight (kg)", p.metadata.bolGrossWeightKg ?? "N/A"],
    [""],
    ["Audit Summary"],
    ["Total Line Items", p.summary.totalLineItems],
    ["Critical Mismatches", p.summary.criticalMismatchCount],
    ["Warnings", p.summary.warningCount],
    ["Overall Status", p.summary.overallStatus],
    ["Audit Date", new Date(audit.created_at).toLocaleDateString()],
    ["Source", audit.source.toUpperCase()],
  ];
  return XLSX.utils.aoa_to_sheet(data);
}

// ---- Tab 2: Line-Item Detail ----
function buildLineItemSheet(payload: AuditPayload) {
  const headers = [
    "Line #",
    "SKU",
    "Description",
    "HTS Code",
    "HTS Valid",
    "Suggested HTS",
    "Invoice Qty",
    "Packing Qty",
    "BOL Qty",
    "Unit Price (USD)",
    "Extracted Total",
    "Calculated Total",
    "Variance",
    "Status",
    "Discrepancy Note",
  ];

  const rows = payload.lineItems.map((item) => [
    item.lineNumber,
    item.sku,
    item.description,
    item.extractedHtsCode,
    item.htsValidation.isValidFormat ? "YES" : "NO",
    item.htsValidation.suggestedHtsCode,
    item.invoiceQty,
    item.packingListQty,
    item.bolQty ?? "N/A",
    item.unitPrice,
    item.extractedLineTotal,
    item.calculatedLineTotal,
    +(item.extractedLineTotal - item.calculatedLineTotal).toFixed(2),
    item.status,
    item.discrepancyExplanation ?? "",
  ]);

  return XLSX.utils.aoa_to_sheet([headers, ...rows]);
}

// ---- Tab 3: QuickBooks-compatible CSV Bill Import ----
function buildQuickBooksSheet(audit: AuditRecord) {
  const p = audit.audit_payload;
  const headers = [
    "BillDate",
    "DueDate",
    "VendorName",
    "Account",
    "Description",
    "Qty",
    "UnitCost",
    "Amount",
    "Class",
  ];

  const dueDate = new Date(audit.created_at);
  dueDate.setDate(dueDate.getDate() + 30);

  const rows = p.lineItems.map((item) => [
    new Date(audit.created_at).toLocaleDateString("en-US"),
    dueDate.toLocaleDateString("en-US"),
    p.metadata.supplierName,
    "Cost of Goods Sold",
    `${item.description} (SKU: ${item.sku}, HTS: ${item.extractedHtsCode})`,
    item.invoiceQty,
    item.unitPrice,
    item.extractedLineTotal,
    "Import",
  ]);

  return XLSX.utils.aoa_to_sheet([headers, ...rows]);
}

export function generateAuditWorkbook(audit: AuditRecord): Buffer {
  const wb = XLSX.utils.book_new();

  XLSX.utils.book_append_sheet(wb, buildSummarySheet(audit), "Audit Summary");
  XLSX.utils.book_append_sheet(
    wb,
    buildLineItemSheet(audit.audit_payload),
    "Line Item Detail"
  );
  XLSX.utils.book_append_sheet(wb, buildQuickBooksSheet(audit), "QuickBooks Import");

  return XLSX.write(wb, { type: "buffer", bookType: "xlsx" }) as Buffer;
}

export function generateQuickBooksCSV(audit: AuditRecord): string {
  const p = audit.audit_payload;
  const dueDate = new Date(audit.created_at);
  dueDate.setDate(dueDate.getDate() + 30);

  const headers = "BillDate,DueDate,VendorName,Account,Description,Qty,UnitCost,Amount,Class";
  const rows = p.lineItems.map((item) => {
    const cols = [
      new Date(audit.created_at).toLocaleDateString("en-US"),
      dueDate.toLocaleDateString("en-US"),
      `"${p.metadata.supplierName}"`,
      "Cost of Goods Sold",
      `"${item.description} (SKU: ${item.sku})"`,
      item.invoiceQty,
      item.unitPrice,
      item.extractedLineTotal,
      "Import",
    ];
    return cols.join(",");
  });

  return [headers, ...rows].join("\n");
}
