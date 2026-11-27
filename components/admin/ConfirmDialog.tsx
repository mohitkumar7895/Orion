"use client";

import React from "react";
import { NativeModalDialog } from "@/components/shared/NativeModalDialog";

interface ConfirmDialogProps {
  open: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  onCancel: () => void;
  onConfirm: () => void;
  loading?: boolean;
}

export function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel = "Delete",
  onCancel,
  onConfirm,
  loading = false,
}: ConfirmDialogProps) {
  return (
    <NativeModalDialog open={open} onClose={onCancel} title={title} lightDismiss={false}>
      <p className="text-sm leading-relaxed text-slate-600">{message}</p>
      <div className="mt-6 flex items-center justify-end gap-3">
        <button
          type="button"
          autoFocus
          onClick={onCancel}
          className="border border-slate-300 bg-white px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.18em] text-[#0F243E] hover:bg-slate-50 cursor-pointer"
        >
          Cancel
        </button>
        <button
          type="button"
          disabled={loading}
          onClick={onConfirm}
          className="bg-rose-600 px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.18em] text-white hover:bg-rose-700 disabled:opacity-50 cursor-pointer"
        >
          {loading ? "Processing..." : confirmLabel}
        </button>
      </div>
    </NativeModalDialog>
  );
}
