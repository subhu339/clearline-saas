import { clsx } from "clsx";
import type { LineItemStatus, AuditStatus } from "@/lib/supabase";

type PillStatus = LineItemStatus | AuditStatus;

const CONFIG: Record<
  PillStatus,
  { label: string; className: string }
> = {
  VERIFIED_MATCH: {
    label: "Verified Match",
    className: "bg-[#DCFCE7] text-[#166534]",
  },
  CRITICAL_MISMATCH: {
    label: "Critical Mismatch",
    className: "bg-[#FEE2E2] text-[#991B1B]",
  },
  HTS_WARNING: {
    label: "HTS Warning",
    className: "bg-[#FEF3C7] text-[#92400E]",
  },
  WEIGHT_WARNING: {
    label: "Weight Warning",
    className: "bg-[#FEF3C7] text-[#92400E]",
  },
  MATH_ERROR: {
    label: "Math Error",
    className: "bg-[#FEE2E2] text-[#991B1B]",
  },
  WARNINGS_ONLY: {
    label: "Warnings Only",
    className: "bg-[#FEF3C7] text-[#92400E]",
  },
  DISCREPANCIES_FOUND: {
    label: "Discrepancies Found",
    className: "bg-[#FEE2E2] text-[#991B1B]",
  },
  PROCESSING: {
    label: "Processing",
    className: "bg-[#F1F5F9] text-[#475569]",
  },
};

interface StatusPillProps {
  status: PillStatus;
  className?: string;
}

export default function StatusPill({ status, className }: StatusPillProps) {
  const config = CONFIG[status] ?? {
    label: status,
    className: "bg-[#F1F5F9] text-[#475569]",
  };

  return (
    <span
      className={clsx(
        "inline-flex items-center text-xs font-semibold px-2.5 py-0.5 rounded-full whitespace-nowrap",
        config.className,
        className
      )}
    >
      {config.label}
    </span>
  );
}
