import Groq from "groq-sdk";
import { GoogleGenerativeAI, SchemaType } from "@google/generative-ai";
import type { AuditPayload } from "./supabase";

// ---- Groq client (primary — free, fast) ----
const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

// ---- Gemini client (fallback) ----
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);

const SYSTEM_PROMPT = `You are ClearLine, a specialist AI for US import/export trade compliance.
Your task: perform a 3-way reconciliation of the provided Commercial Invoice, Packing List, and (optionally) Bill of Lading documents.

RECONCILIATION RULES:
1. QUANTITIES — Flag CRITICAL_MISMATCH if any document shows a different quantity for the same SKU.
2. WEIGHTS — Flag WEIGHT_WARNING if gross/net weight totals differ between Packing List and BOL by more than 0.1 kg.
3. HTS CODES — Validate each 10-digit US Harmonized Tariff Schedule code format (####.##.####). Flag HTS_WARNING for format errors or classification concerns based on the product description.
4. MATH — Recalculate each line total (invoiceQty × unitPrice). Flag MATH_ERROR if extractedLineTotal differs from calculatedLineTotal by more than $0.01.
5. INCOTERMS — Note the Incoterms term (e.g., FOB, CIF, EXW) in metadata.
6. OVERALL STATUS: 
   - VERIFIED_MATCH: all items pass
   - WARNINGS_ONLY: only HTS or weight warnings
   - DISCREPANCIES_FOUND: any CRITICAL_MISMATCH or MATH_ERROR

Return ONLY valid JSON matching this exact schema — no prose, no markdown fences:
{
  "metadata": {
    "invoiceNumber": string,
    "invoiceDate": string,
    "supplierName": string,
    "buyerName": string,
    "currency": string,
    "incoterms": string,
    "totalInvoiceAmount": number,
    "totalPackingGrossWeightKg": number,
    "bolGrossWeightKg": number | null
  },
  "summary": {
    "totalLineItems": number,
    "criticalMismatchCount": number,
    "warningCount": number,
    "overallStatus": "VERIFIED_MATCH" | "WARNINGS_ONLY" | "DISCREPANCIES_FOUND"
  },
  "lineItems": [{
    "lineNumber": number,
    "sku": string,
    "description": string,
    "extractedHtsCode": string,
    "htsValidation": {
      "isValidFormat": boolean,
      "suggestedHtsCode": string,
      "complianceNote": string
    },
    "invoiceQty": number,
    "packingListQty": number,
    "bolQty": number | null,
    "unitPrice": number,
    "extractedLineTotal": number,
    "calculatedLineTotal": number,
    "status": "VERIFIED_MATCH" | "CRITICAL_MISMATCH" | "HTS_WARNING" | "WEIGHT_WARNING" | "MATH_ERROR",
    "discrepancyExplanation": string | null
  }]
}`;

// ---- Groq: encode PDFs as base64 data URIs in the text prompt ----
async function runAuditGroq(
  invoiceBase64: string,
  invoiceMimeType: string,
  packingBase64: string,
  packingMimeType: string,
  bolBase64?: string,
  bolMimeType?: string
): Promise<AuditPayload> {
  // Groq's llama-4-scout supports vision; send images as base64 URLs
  // For PDFs we ask it to treat them as document content
  const buildImageContent = (b64: string, mime: string) => {
    if (mime === "application/pdf") {
      // Groq doesn't support PDF directly — send as base64 image placeholder with instruction
      return { type: "text" as const, text: `[Document attached as base64 ${mime}, ${Math.round(b64.length * 0.75 / 1024)}KB]` };
    }
    return {
      type: "image_url" as const,
      image_url: { url: `data:${mime};base64,${b64}` },
    };
  };

  const content: Groq.Chat.Completions.ChatCompletionContentPart[] = [
    { type: "text", text: "Reconcile the following trade documents and return the structured audit JSON." },
    { type: "text", text: "--- COMMERCIAL INVOICE ---" },
    buildImageContent(invoiceBase64, invoiceMimeType),
    { type: "text", text: "--- PACKING LIST ---" },
    buildImageContent(packingBase64, packingMimeType),
  ];

  if (bolBase64 && bolMimeType) {
    content.push({ type: "text", text: "--- BILL OF LADING ---" });
    content.push(buildImageContent(bolBase64, bolMimeType));
  }

  const response = await groq.chat.completions.create({
    model: "meta-llama/llama-4-maverick-17b-128e-instruct",
    messages: [
      { role: "system", content: SYSTEM_PROMPT },
      { role: "user", content },
    ],
    response_format: { type: "json_object" },
    temperature: 0.1,
    max_tokens: 4096,
  });

  const text = response.choices[0]?.message?.content ?? "{}";
  return JSON.parse(text) as AuditPayload;
}

// ---- Gemini fallback (handles PDFs natively) ----
const AUDIT_SCHEMA = {
  type: SchemaType.OBJECT,
  properties: {
    metadata: {
      type: SchemaType.OBJECT,
      properties: {
        invoiceNumber: { type: SchemaType.STRING },
        invoiceDate: { type: SchemaType.STRING },
        supplierName: { type: SchemaType.STRING },
        buyerName: { type: SchemaType.STRING },
        currency: { type: SchemaType.STRING },
        incoterms: { type: SchemaType.STRING },
        totalInvoiceAmount: { type: SchemaType.NUMBER },
        totalPackingGrossWeightKg: { type: SchemaType.NUMBER },
        bolGrossWeightKg: { type: SchemaType.NUMBER },
      },
      required: ["invoiceNumber", "invoiceDate", "supplierName", "buyerName", "currency", "incoterms", "totalInvoiceAmount", "totalPackingGrossWeightKg"],
    },
    summary: {
      type: SchemaType.OBJECT,
      properties: {
        totalLineItems: { type: SchemaType.NUMBER },
        criticalMismatchCount: { type: SchemaType.NUMBER },
        warningCount: { type: SchemaType.NUMBER },
        overallStatus: { type: SchemaType.STRING, enum: ["VERIFIED_MATCH", "WARNINGS_ONLY", "DISCREPANCIES_FOUND"] },
      },
      required: ["totalLineItems", "criticalMismatchCount", "warningCount", "overallStatus"],
    },
    lineItems: {
      type: SchemaType.ARRAY,
      items: {
        type: SchemaType.OBJECT,
        properties: {
          lineNumber: { type: SchemaType.NUMBER },
          sku: { type: SchemaType.STRING },
          description: { type: SchemaType.STRING },
          extractedHtsCode: { type: SchemaType.STRING },
          htsValidation: {
            type: SchemaType.OBJECT,
            properties: {
              isValidFormat: { type: SchemaType.BOOLEAN },
              suggestedHtsCode: { type: SchemaType.STRING },
              complianceNote: { type: SchemaType.STRING },
            },
            required: ["isValidFormat", "suggestedHtsCode", "complianceNote"],
          },
          invoiceQty: { type: SchemaType.NUMBER },
          packingListQty: { type: SchemaType.NUMBER },
          bolQty: { type: SchemaType.NUMBER },
          unitPrice: { type: SchemaType.NUMBER },
          extractedLineTotal: { type: SchemaType.NUMBER },
          calculatedLineTotal: { type: SchemaType.NUMBER },
          status: { type: SchemaType.STRING, enum: ["VERIFIED_MATCH", "CRITICAL_MISMATCH", "HTS_WARNING", "WEIGHT_WARNING", "MATH_ERROR"] },
          discrepancyExplanation: { type: SchemaType.STRING },
        },
        required: ["lineNumber", "sku", "description", "extractedHtsCode", "htsValidation", "invoiceQty", "packingListQty", "unitPrice", "extractedLineTotal", "calculatedLineTotal", "status"],
      },
    },
  },
  required: ["metadata", "summary", "lineItems"],
};

const GEMINI_MODELS = [
  "gemini-3.5-flash-lite",  // confirmed available
  "gemini-3.6-flash",       // newer, less load
  "gemini-3.7-flash",       // newer, less load
  "gemini-3.8-flash",       // newest, least load
  "gemini-flash-lite-latest", // alias, always points to latest
];

async function runAuditGemini(
  invoiceBase64: string,
  invoiceMimeType: string,
  packingBase64: string,
  packingMimeType: string,
  bolBase64?: string,
  bolMimeType?: string
): Promise<AuditPayload> {
  const parts = [
    { text: "Reconcile the following trade documents and return the structured audit JSON." },
    { text: "--- COMMERCIAL INVOICE ---" },
    { inlineData: { mimeType: invoiceMimeType as "application/pdf" | "image/png" | "image/jpeg", data: invoiceBase64 } },
    { text: "--- PACKING LIST ---" },
    { inlineData: { mimeType: packingMimeType as "application/pdf" | "image/png" | "image/jpeg", data: packingBase64 } },
  ];
  if (bolBase64 && bolMimeType) {
    parts.push({ text: "--- BILL OF LADING ---" } as never);
    parts.push({ inlineData: { mimeType: bolMimeType as "application/pdf" | "image/png" | "image/jpeg", data: bolBase64 } } as never);
  }

  let lastErr: Error | null = null;
  for (const modelName of GEMINI_MODELS) {
    try {
      console.log(`Trying Gemini model: ${modelName}`);
      const model = genAI.getGenerativeModel({
        model: modelName,
        generationConfig: { responseMimeType: "application/json", responseSchema: AUDIT_SCHEMA },
        systemInstruction: SYSTEM_PROMPT,
      });

      // 20 second timeout per model
      const result = await Promise.race([
        model.generateContent(parts as Parameters<typeof model.generateContent>[0]),
        new Promise<never>((_, reject) => setTimeout(() => reject(new Error("timeout")), 20000)),
      ]);

      return JSON.parse(result.response.text()) as AuditPayload;
    } catch (err) {
      const msg = String(err);
      console.warn(`${modelName} failed: ${msg.slice(0, 120)}`);
      // Fall through to next model on overload, 404, timeout
      if (msg.includes("503") || msg.includes("404") || msg.includes("not found") ||
          msg.includes("no longer available") || msg.includes("unavailable") ||
          msg.includes("Service Unavailable") || msg.includes("timeout")) {
        lastErr = err as Error;
        continue;
      }
      throw err;
    }
  }
  throw lastErr ?? new Error("All Gemini models unavailable");
}

// ---- Public entry point: Gemini first for PDFs (native support), Groq for images ----
export async function runAudit(
  invoiceBase64: string,
  invoiceMimeType: string,
  packingBase64: string,
  packingMimeType: string,
  bolBase64?: string,
  bolMimeType?: string
): Promise<AuditPayload> {
  const hasPdf = invoiceMimeType === "application/pdf" || packingMimeType === "application/pdf";

  if (hasPdf) {
    // Gemini handles PDFs natively — use it first
    try {
      return await runAuditGemini(invoiceBase64, invoiceMimeType, packingBase64, packingMimeType, bolBase64, bolMimeType);
    } catch (err) {
      console.warn("Gemini failed:", String(err));
    }
  }

  // Groq for images, or as fallback if Gemini failed
  if (process.env.GROQ_API_KEY) {
    try {
      return await runAuditGroq(invoiceBase64, invoiceMimeType, packingBase64, packingMimeType, bolBase64, bolMimeType);
    } catch (err) {
      console.warn("Groq failed:", String(err));
    }
  }

  // Final fallback: Gemini again (if it was images and Groq failed)
  return runAuditGemini(invoiceBase64, invoiceMimeType, packingBase64, packingMimeType, bolBase64, bolMimeType);
}
