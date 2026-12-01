"use client";

import React, { useEffect, useId, useRef } from "react";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";

interface NativeModalDialogProps {
  open: boolean;
  onClose: () => void;
  title?: string;
  subtitle?: string;
  ariaLabel?: string;
  wide?: boolean;
  flush?: boolean;
  lightDismiss?: boolean;
  children: React.ReactNode;
  className?: string;
}

/**
 * Native <dialog> modal following modern web standards:
 * - Opened via showModal() (no manual role="dialog", aria-modal, or focus trap)
 * - Scroll containment via CSS dialog:modal & dialog::backdrop overscroll-behavior
 * - closedby="any" with pointerdown/pointerup fallback for Safari
 */
export function NativeModalDialog({
  open,
  onClose,
  title,
  subtitle,
  ariaLabel,
  wide = false,
  flush = false,
  lightDismiss = true,
  children,
  className,
}: NativeModalDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const handleClose = () => {
      dialog.returnValue = "";
      onClose();
    };

    dialog.addEventListener("close", handleClose);

    // Fallback light dismiss when native closedby is unsupported (e.g. Safari)
    let cleanupFallback: (() => void) | undefined;
    if (lightDismiss && typeof HTMLDialogElement !== "undefined" && !("closedBy" in HTMLDialogElement.prototype)) {
      const outside = (e: PointerEvent) => {
        const r = dialog.getBoundingClientRect();
        return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
      };
      let pressedOutside = false;
      const onDown = (e: PointerEvent) => {
        pressedOutside = outside(e);
      };
      const onUp = (e: PointerEvent) => {
        if (pressedOutside && outside(e) && dialog.open) {
          dialog.close();
        }
      };
      dialog.addEventListener("pointerdown", onDown);
      dialog.addEventListener("pointerup", onUp);
      cleanupFallback = () => {
        dialog.removeEventListener("pointerdown", onDown);
        dialog.removeEventListener("pointerup", onUp);
      };
    }

    return () => {
      dialog.removeEventListener("close", handleClose);
      cleanupFallback?.();
    };
  }, [onClose, lightDismiss]);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={title ? titleId : undefined}
      aria-label={!title ? ariaLabel || "Dialog" : undefined}
      {...({ closedby: lightDismiss ? "any" : "closerequest" } as Record<string, unknown>)}
      className={cn("orion-dialog", wide && "orion-dialog-wide", className)}
    >
      <div className="relative flex max-h-[92dvh] w-full flex-col overflow-hidden rounded-sm border border-slate-200 bg-white text-[#16202C] shadow-2xl">
        {(title || subtitle) && (
          <div className="flex items-start justify-between gap-4 border-b border-slate-200 bg-[#F8F6F2] px-6 py-5 sm:px-8">
            <div>
              {title && (
                <h1 id={titleId} className="font-editorial text-2xl font-medium tracking-wide text-[#0F243E] sm:text-3xl">
                  {title}
                </h1>
              )}
              {subtitle && <p className="mt-1 text-sm text-slate-600">{subtitle}</p>}
            </div>
            <button
              type="button"
              onClick={() => dialogRef.current?.close()}
              aria-label="Close dialog"
              className="flex h-10 w-10 shrink-0 items-center justify-center border border-slate-300 text-[#0F243E] transition hover:bg-[#0F243E] hover:text-white cursor-pointer"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        )}
        <div className={cn("overflow-y-auto", flush ? "p-0" : "px-6 py-6 sm:px-8")}>{children}</div>
      </div>
    </dialog>
  );
}
