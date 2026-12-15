import type { AuditPayload } from "./supabase";

// Pre-built sample audit with 2 hidden compliance errors:
// 1. Qty mismatch on APX-402 (Invoice 500 vs PL/BOL 480)
// 2. HTS code format warning on APX-917
export const SAMPLE_AUDIT_PAYLOAD: AuditPayload = {
  metadata: {
    invoiceNumber: "INV-2026-8841",
    invoiceDate: "2026-12-10",
    supplierName: "Shenzhen Apex Industrial Ltd.",
    buyerName: "Midwest Supply & Distribution LLC",
    currency: "USD",
    incoterms: "FOB Ningbo",
    totalInvoiceAmount: 24500.0,
    totalPackingGrossWeightKg: 1420.5,
    bolGrossWeightKg: 1420.5,
  },
  summary: {
    totalLineItems: 4,
    criticalMismatchCount: 1,
    warningCount: 1,
    overallStatus: "DISCREPANCIES_FOUND",
  },
  lineItems: [
    {
      lineNumber: 1,
      sku: "APX-402",
      description: "Stainless Steel Hydraulic Valves 2-inch",
      extractedHtsCode: "8481.80.9050",
      htsValidation: {
        isValidFormat: true,
        suggestedHtsCode: "8481.80.9050",
        complianceNote: "Valid 10-digit US HTS code for industrial hydraulic valves.",
      },
      invoiceQty: 500,
      packingListQty: 480,
      bolQty: 480,
      unitPrice: 25.0,
      extractedLineTotal: 12500.0,
      calculatedLineTotal: 12500.0,
      status: "CRITICAL_MISMATCH",
      discrepancyExplanation:
        "Quantity mismatch: Invoice bills 500 units ($12,500), while Packing List and BOL both show 480 units (−20 units, −$500 overbill).",
    },
    {
      lineNumber: 2,
      sku: "APX-917",
      description: "Pneumatic Actuator Assembly 3/4 NPT",
      extractedHtsCode: "8412.21",
      htsValidation: {
        isValidFormat: false,
        suggestedHtsCode: "8412.21.0030",
        complianceNote:
          "Extracted HTS code is only 7 digits. US CBP requires a full 10-digit statistical suffix. Suggested: 8412.21.0030.",
      },
      invoiceQty: 200,
      packingListQty: 200,
      bolQty: 200,
      unitPrice: 42.0,
      extractedLineTotal: 8400.0,
      calculatedLineTotal: 8400.0,
      status: "HTS_WARNING",
      discrepancyExplanation:
        "HTS code '8412.21' is incomplete. CBP requires the full 10-digit code for duty rate determination.",
    },
    {
      lineNumber: 3,
      sku: "APX-055",
      description: "Brass Compression Fittings 1/2 inch (box of 50)",
      extractedHtsCode: "7412.20.0050",
      htsValidation: {
        isValidFormat: true,
        suggestedHtsCode: "7412.20.0050",
        complianceNote: "Valid 10-digit HTS code for brass fittings.",
      },
      invoiceQty: 50,
      packingListQty: 50,
      bolQty: 50,
      unitPrice: 36.0,
      extractedLineTotal: 1800.0,
      calculatedLineTotal: 1800.0,
      status: "VERIFIED_MATCH",
      discrepancyExplanation: null,
    },
    {
      lineNumber: 4,
      sku: "APX-331",
      description: "PTFE Sealing Tape Industrial Grade 25m Roll",
      extractedHtsCode: "3919.90.5060",
      htsValidation: {
        isValidFormat: true,
        suggestedHtsCode: "3919.90.5060",
        complianceNote: "Valid 10-digit HTS code for PTFE self-adhesive tape.",
      },
      invoiceQty: 100,
      packingListQty: 100,
      bolQty: 100,
      unitPrice: 8.0,
      extractedLineTotal: 800.0,
      calculatedLineTotal: 800.0,
      status: "VERIFIED_MATCH",
      discrepancyExplanation: null,
    },
  ],
};

export const SAMPLE_AUDIT_ID = "sample-demo-shipment-001";
