"use client";

import { useState } from "react";
import { clsx } from "clsx";
import StatusPill from "./StatusPill";
import type { LineItem, AuditPayload } from "@/lib/supabase";
import { ChevronRight, X, Check, Edit3 } from "lucide-react";

function fmt(n: number, currency = "USD") {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    minimumFractionDigits: 2,
  }).format(n);
}

function fmtQty(n: number | null) {
  if (n === null) return <span className="text-[#94A3B8]">—</span>;
  return <span className="font-mono">{n.toLocaleString()}</span>;
}

// ----- Resolution Drawer -----

interface DrawerProps {
  item: LineItem;
  currency: string;
  onClose: () => void;
  onAcceptInvoice: () => void;
  onAcceptPacking: () => void;
  onApplyHts: () => void;
}

function ResolutionDrawer({
  item,
  currency,
  onClose,
  onAcceptInvoice,
  onAcceptPacking,
  onApplyHts,
}: DrawerProps) {
  return (
    <div className="fixed inset-0 z-50 flex justify-end" aria-modal="true">
      <div
        className="flex-1 bg-black/20"
        onClick={onClose}
        aria-hidden="true"
      />
      <div className="w-full max-w-sm bg-white border-l border-[#E2E8F0] shadow-xl flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-[#E2E8F0]">
          <div>
            <p className="text-xs text-[#475569] font-medium uppercase tracking-wide">
              Line {item.lineNumber}
            </p>
            <h3 className="text-sm font-semibold text-[#0F172A] mt-0.5">
              {item.sku}
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded hover:bg-[#F8FAFC] text-[#475569]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
          <StatusPill status={item.status} />

          <p className="text-sm text-[#475569]">{item.description}</p>

          {item.discrepancyExplanation && (
            <div className="bg-[#FEF3C7] border border-[#FDE68A] rounded-lg p-3">
              <p className="text-xs font-medium text-[#92400E] leading-relaxed">
                {item.discrepancyExplanation}
              </p>
            </div>
          )}

          {/* Quantity comparison */}
          <div className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg p-3 space-y-2">
            <p className="text-xs font-medium text-[#475569] uppercase tracking-wide">
              Quantity Comparison
            </p>
            <div className="grid grid-cols-3 gap-2 text-center">
              {[
                { label: "Invoice", qty: item.invoiceQty },
                { label: "Packing", qty: item.packingListQty },
                { label: "BOL", qty: item.bolQty },
              ].map(({ label, qty }) => (
                <div key={label}>
                  <p className="text-xs text-[#475569]">{label}</p>
                  <p className="font-mono font-semibold text-[#0F172A]">
                    {qty ?? "—"}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* HTS */}
          <div className="space-y-1">
            <p className="text-xs font-medium text-[#475569] uppercase tracking-wide">
              HTS Code
            </p>
            <p className="font-mono text-sm text-[#0F172A]">
              {item.extractedHtsCode}
            </p>
            {!item.htsValidation.isValidFormat && (
              <p className="text-xs text-[#92400E]">
                Suggested:{" "}
                <span className="font-mono font-medium">
                  {item.htsValidation.suggestedHtsCode}
                </span>
              </p>
            )}
            <p className="text-xs text-[#475569]">
              {item.htsValidation.complianceNote}
            </p>
          </div>
        </div>

        {/* Actions */}
        <div className="border-t border-[#E2E8F0] px-5 py-4 space-y-2">
          <p className="text-xs font-medium text-[#475569] uppercase tracking-wide mb-3">
            1-Click Fixes
          </p>

          {item.status === "CRITICAL_MISMATCH" && (
            <>
              <button
                onClick={onAcceptInvoice}
                className="w-full flex items-center gap-2 text-sm px-3 py-2 rounded-md border border-[#E2E8F0] hover:bg-[#F8FAFC] text-[#0F172A] transition-colors"
              >
                <Check className="w-4 h-4 text-[#166534]" />
                Accept Invoice Quantity ({item.invoiceQty})
              </button>
              <button
                onClick={onAcceptPacking}
                className="w-full flex items-center gap-2 text-sm px-3 py-2 rounded-md border border-[#E2E8F0] hover:bg-[#F8FAFC] text-[#0F172A] transition-colors"
              >
                <Check className="w-4 h-4 text-[#166534]" />
                Accept Packing List Quantity ({item.packingListQty})
              </button>
            </>
          )}

          {(item.status === "HTS_WARNING" || !item.htsValidation.isValidFormat) && (
            <button
              onClick={onApplyHts}
              className="w-full flex items-center gap-2 text-sm px-3 py-2 rounded-md border border-[#E2E8F0] hover:bg-[#F8FAFC] text-[#0F172A] transition-colors"
            >
              <Edit3 className="w-4 h-4 text-[#92400E]" />
              Apply Suggested HTS ({item.htsValidation.suggestedHtsCode})
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

// ----- Main Table -----

interface ReconciliationTableProps {
  payload: AuditPayload;
}

export default function ReconciliationTable({ payload }: ReconciliationTableProps) {
  const [selectedItem, setSelectedItem] = useState<LineItem | null>(null);
  const [resolvedItems, setResolvedItems] = useState<Set<number>>(new Set());

  const markResolved = (lineNumber: number) => {
    setResolvedItems((prev) => new Set(prev).add(lineNumber));
    setSelectedItem(null);
  };

  const isCritical = (item: LineItem) =>
    item.status === "CRITICAL_MISMATCH" || item.status === "MATH_ERROR";
  const isWarning = (item: LineItem) =>
    item.status === "HTS_WARNING" || item.status === "WEIGHT_WARNING";

  return (
    <div className="relative">
      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-[#E2E8F0]">
              {[
                "#",
                "SKU",
                "Description",
                "HTS Code",
                "Inv Qty",
                "Pkg Qty",
                "BOL Qty",
                "Unit Price",
                "Total",
                "Status",
                "",
              ].map((h) => (
                <th
                  key={h}
                  className="text-left text-xs font-medium text-[#475569] uppercase tracking-wide px-3 py-2.5 whitespace-nowrap"
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {payload.lineItems.map((item) => {
              const isResolved = resolvedItems.has(item.lineNumber);
              const rowBg = isResolved
                ? ""
                : isCritical(item)
                ? "bg-[#FEF2F2]"
                : isWarning(item)
                ? "bg-[#FFFBEB]"
                : "";

              return (
                <tr
                  key={item.lineNumber}
                  className={clsx(
                    "border-b border-[#F1F5F9] hover:bg-[#F8FAFC] transition-colors cursor-pointer",
                    rowBg
                  )}
                  onClick={() =>
                    item.status !== "VERIFIED_MATCH"
                      ? setSelectedItem(item)
                      : undefined
                  }
                >
                  <td className="px-3 py-3 font-mono text-[#475569]">
                    {item.lineNumber}
                  </td>
                  <td className="px-3 py-3 font-mono font-medium text-[#0F172A] whitespace-nowrap">
                    {item.sku}
                  </td>
                  <td className="px-3 py-3 text-[#0F172A] max-w-[200px] truncate">
                    {item.description}
                  </td>
                  <td className="px-3 py-3 font-mono text-[#0F172A] whitespace-nowrap">
                    <span
                      className={clsx(
                        !item.htsValidation.isValidFormat && "text-[#92400E]"
                      )}
                    >
                      {item.extractedHtsCode}
                    </span>
                  </td>
                  <td className="px-3 py-3 font-mono text-right">
                    {fmtQty(item.invoiceQty)}
                  </td>
                  <td
                    className={clsx(
                      "px-3 py-3 font-mono text-right",
                      !isResolved &&
                        item.packingListQty !== item.invoiceQty &&
                        "text-[#991B1B] font-semibold"
                    )}
                  >
                    {fmtQty(item.packingListQty)}
                  </td>
                  <td className="px-3 py-3 font-mono text-right">
                    {fmtQty(item.bolQty ?? null)}
                  </td>
                  <td className="px-3 py-3 font-mono text-right">
                    {fmt(item.unitPrice, payload.metadata.currency)}
                  </td>
                  <td className="px-3 py-3 font-mono text-right">
                    {fmt(item.extractedLineTotal, payload.metadata.currency)}
                  </td>
                  <td className="px-3 py-3">
                    {isResolved ? (
                      <span className="pill-verified">Resolved</span>
                    ) : (
                      <StatusPill status={item.status} />
                    )}
                  </td>
                  <td className="px-3 py-3">
                    {item.status !== "VERIFIED_MATCH" && !isResolved && (
                      <ChevronRight className="w-4 h-4 text-[#94A3B8]" />
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Totals row */}
      <div className="flex items-center justify-between px-3 py-3 border-t border-[#E2E8F0] bg-[#F8FAFC]">
        <span className="text-xs font-medium text-[#475569]">
          {payload.summary.totalLineItems} line items
        </span>
        <span className="font-mono font-semibold text-[#0F172A]">
          Total: {fmt(payload.metadata.totalInvoiceAmount, payload.metadata.currency)}
        </span>
      </div>

      {/* Resolution drawer */}
      {selectedItem && (
        <ResolutionDrawer
          item={selectedItem}
          currency={payload.metadata.currency}
          onClose={() => setSelectedItem(null)}
          onAcceptInvoice={() => markResolved(selectedItem.lineNumber)}
          onAcceptPacking={() => markResolved(selectedItem.lineNumber)}
          onApplyHts={() => markResolved(selectedItem.lineNumber)}
        />
      )}
    </div>
  );
}
