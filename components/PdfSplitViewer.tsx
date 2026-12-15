"use client";

import { useState } from "react";
import { clsx } from "clsx";
import { FileText, ExternalLink } from "lucide-react";

interface Tab {
  id: string;
  label: string;
  url: string | null;
}

interface PdfSplitViewerProps {
  invoiceUrl: string | null;
  packingUrl: string | null;
  bolUrl: string | null;
}

export default function PdfSplitViewer({
  invoiceUrl,
  packingUrl,
  bolUrl,
}: PdfSplitViewerProps) {
  const tabs: Tab[] = [
    { id: "invoice", label: "Commercial Invoice", url: invoiceUrl },
    { id: "packing", label: "Packing List", url: packingUrl },
    ...(bolUrl ? [{ id: "bol", label: "Bill of Lading", url: bolUrl }] : []),
  ];

  const [activeTab, setActiveTab] = useState(tabs[0]?.id ?? "invoice");
  const current = tabs.find((t) => t.id === activeTab);

  return (
    <div className="flex flex-col h-full border border-[#E2E8F0] rounded-lg bg-white overflow-hidden">
      {/* Tab bar */}
      <div className="flex border-b border-[#E2E8F0] bg-[#F8FAFC] overflow-x-auto">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={clsx(
              "flex-shrink-0 px-4 py-2.5 text-xs font-medium border-b-2 transition-colors whitespace-nowrap",
              activeTab === tab.id
                ? "border-[#0F172A] text-[#0F172A]"
                : "border-transparent text-[#475569] hover:text-[#0F172A]"
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Viewer */}
      <div className="flex-1 relative">
        {current?.url ? (
          <>
            {current.url.endsWith(".pdf") ||
            current.url.includes("application/pdf") ? (
              <iframe
                src={`${current.url}#toolbar=0`}
                className="w-full h-full"
                title={current.label}
              />
            ) : (
              // Image files
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={current.url}
                alt={current.label}
                className="w-full h-full object-contain p-4"
              />
            )}
            {/* Open in new tab */}
            <a
              href={current.url}
              target="_blank"
              rel="noopener noreferrer"
              className="absolute top-3 right-3 flex items-center gap-1 text-xs bg-white border border-[#E2E8F0] px-2.5 py-1 rounded shadow-sm hover:bg-[#F8FAFC] transition-colors text-[#475569]"
            >
              <ExternalLink className="w-3 h-3" />
              Open
            </a>
          </>
        ) : (
          // No URL — sample mode or file not stored
          <div className="flex flex-col items-center justify-center h-full gap-3 text-[#94A3B8] p-8">
            <div className="w-12 h-12 rounded-full bg-[#F8FAFC] border border-[#E2E8F0] flex items-center justify-center">
              <FileText className="w-6 h-6" />
            </div>
            <div className="text-center">
              <p className="text-sm font-medium text-[#475569]">
                {current?.label ?? "Document"}
              </p>
              <p className="text-xs text-[#94A3B8] mt-0.5">
                Preview not available for sample data
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
