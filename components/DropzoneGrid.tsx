"use client";

import { useCallback, useState } from "react";
import { useDropzone } from "react-dropzone";
import { clsx } from "clsx";
import { FileText, Upload, X, AlertCircle } from "lucide-react";

type DocType = "invoice" | "packing" | "bol";

interface DropzoneSlotProps {
  label: string;
  sublabel: string;
  required?: boolean;
  file: File | null;
  onDrop: (file: File) => void;
  onRemove: () => void;
}

function DropzoneSlot({
  label,
  sublabel,
  required = false,
  file,
  onDrop,
  onRemove,
}: DropzoneSlotProps) {
  const handleDrop = useCallback(
    (acceptedFiles: File[]) => {
      if (acceptedFiles[0]) onDrop(acceptedFiles[0]);
    },
    [onDrop]
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop: handleDrop,
    accept: {
      "application/pdf": [".pdf"],
      "image/png": [".png"],
      "image/jpeg": [".jpg", ".jpeg"],
    },
    maxFiles: 1,
    maxSize: 10 * 1024 * 1024,
  });

  if (file) {
    return (
      <div className="border border-[#E2E8F0] rounded-lg p-4 bg-white flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-md bg-[#F8FAFC] border border-[#E2E8F0] flex items-center justify-center flex-shrink-0">
            <FileText className="w-4 h-4 text-[#475569]" />
          </div>
          <div className="min-w-0">
            <p className="text-sm font-medium text-[#0F172A] truncate max-w-[200px]">
              {file.name}
            </p>
            <p className="text-xs text-[#475569]">
              {(file.size / 1024).toFixed(0)} KB · {label}
            </p>
          </div>
        </div>
        <button
          onClick={onRemove}
          className="p-1.5 rounded hover:bg-[#F8FAFC] text-[#475569] hover:text-[#0F172A] transition-colors"
          aria-label="Remove file"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    );
  }

  return (
    <div
      {...getRootProps()}
      className={clsx(
        "border-2 border-dashed rounded-lg p-6 cursor-pointer transition-colors",
        isDragActive
          ? "border-[#0F172A] bg-[#F8FAFC]"
          : "border-[#E2E8F0] hover:border-[#CBD5E1] bg-white"
      )}
    >
      <input {...getInputProps()} />
      <div className="flex flex-col items-center gap-2 text-center">
        <div className="w-10 h-10 rounded-full bg-[#F8FAFC] border border-[#E2E8F0] flex items-center justify-center">
          <Upload className="w-4 h-4 text-[#475569]" />
        </div>
        <div>
          <p className="text-sm font-medium text-[#0F172A]">
            {label}
            {required && (
              <span className="text-[#991B1B] ml-1" aria-label="required">
                *
              </span>
            )}
          </p>
          <p className="text-xs text-[#475569] mt-0.5">{sublabel}</p>
        </div>
        <p className="text-xs text-[#94A3B8]">PDF, PNG, JPG · max 10 MB</p>
      </div>
    </div>
  );
}

interface DropzoneGridProps {
  onSubmit: (invoice: File, packing: File, bol?: File) => void;
  onLoadSample: () => void;
  isLoading: boolean;
  auditCount?: number;
  maxAudits?: number;
  isPro?: boolean;
  guestLimitReached?: boolean;
}

export default function DropzoneGrid({
  onSubmit,
  onLoadSample,
  isLoading,
  auditCount = 0,
  maxAudits = 3,
  isPro = false,
  guestLimitReached = false,
}: DropzoneGridProps) {
  const [files, setFiles] = useState<Record<DocType, File | null>>({
    invoice: null,
    packing: null,
    bol: null,
  });

  const setFile = (type: DocType) => (file: File) =>
    setFiles((prev) => ({ ...prev, [type]: file }));

  const removeFile = (type: DocType) => () =>
    setFiles((prev) => ({ ...prev, [type]: null }));

  const canSubmit = files.invoice && files.packing && !isLoading;
  const remaining = isPro ? Infinity : maxAudits - auditCount;

  const handleSubmit = () => {
    if (!files.invoice || !files.packing) return;
    onSubmit(files.invoice, files.packing, files.bol ?? undefined);
  };

  return (
    <div className="space-y-5">
      {/* Sample banner */}
      <div className="flex items-center gap-3 bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg px-4 py-3">
        <AlertCircle className="w-4 h-4 text-[#475569] flex-shrink-0" />
        <p className="text-sm text-[#475569]">
          No documents ready?{" "}
          <button
            onClick={onLoadSample}
            disabled={isLoading}
            className="font-medium text-[#0F172A] underline hover:no-underline"
          >
            Load sample shipment PDFs with 2 hidden compliance errors
          </button>
        </p>
      </div>

      {/* Usage meter */}
      {!isPro && (
        <div className="flex items-center justify-between text-sm">
          <span className="text-[#475569]">Audit usage this month</span>
          <span className="font-mono font-medium text-[#0F172A]">
            {auditCount} / {maxAudits} used
          </span>
        </div>
      )}

      {guestLimitReached && (
        <div className="bg-[#FEE2E2] border border-[#FECACA] rounded-lg px-4 py-3">
          <p className="text-sm text-[#991B1B] font-medium">
            Guest limit reached.{" "}
            <a href="/sign-up" className="underline">
              Create a free account
            </a>{" "}
            to get 3 audits/month.
          </p>
        </div>
      )}

      {/* Dropzone grid */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <DropzoneSlot
          label="Commercial Invoice"
          sublabel="Required · 2-way & 3-way match"
          required
          file={files.invoice}
          onDrop={setFile("invoice")}
          onRemove={removeFile("invoice")}
        />
        <DropzoneSlot
          label="Packing List"
          sublabel="Required · qty & weight check"
          required
          file={files.packing}
          onDrop={setFile("packing")}
          onRemove={removeFile("packing")}
        />
        <DropzoneSlot
          label="Bill of Lading"
          sublabel="Optional · 3-way BOL check"
          file={files.bol}
          onDrop={setFile("bol")}
          onRemove={removeFile("bol")}
        />
      </div>

      {/* Submit */}
      <button
        onClick={handleSubmit}
        disabled={!canSubmit || guestLimitReached || remaining <= 0}
        className={clsx(
          "w-full py-3 rounded-lg text-sm font-semibold transition-colors",
          canSubmit && !guestLimitReached && remaining > 0
            ? "bg-[#0F172A] text-white hover:bg-[#1E293B]"
            : "bg-[#E2E8F0] text-[#94A3B8] cursor-not-allowed"
        )}
      >
        {isLoading ? (
          <span className="flex items-center justify-center gap-2">
            <svg
              className="animate-spin h-4 w-4"
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
            >
              <circle
                className="opacity-25"
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                strokeWidth="4"
              />
              <path
                className="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8v8z"
              />
            </svg>
            Running AI audit…
          </span>
        ) : (
          "Run Compliance Audit →"
        )}
      </button>
    </div>
  );
}
