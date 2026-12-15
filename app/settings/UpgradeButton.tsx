"use client";

import { useState } from "react";

export default function UpgradeButton() {
  const [loading, setLoading] = useState(false);

  const handleUpgrade = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/stripe/checkout", { method: "POST" });
      const data = await res.json();
      if (data.url) {
        window.location.href = data.url;
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <button
      onClick={handleUpgrade}
      disabled={loading}
      className="inline-flex items-center gap-2 bg-[#0F172A] text-white text-sm font-semibold px-4 py-2.5 rounded-lg hover:bg-[#1E293B] transition-colors disabled:opacity-60"
    >
      {loading ? "Redirecting…" : "Upgrade to Pro ($49/mo) →"}
    </button>
  );
}
