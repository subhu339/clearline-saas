import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "ClearLine — AI Trade Compliance & Invoice Reconciliation",
  description:
    "Catch invoice & packing list discrepancies before US Customs does. Upload your Commercial Invoice, Packing List, and Bill of Lading — ClearLine reconciles quantities, weights, math, and 10-digit HTS codes in seconds.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      </head>
      <body className="min-h-screen bg-canvas antialiased">{children}</body>
    </html>
  );
}
