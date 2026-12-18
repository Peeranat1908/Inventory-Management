"use client";

import { useEffect, useId, useRef, type ReactNode } from "react";
import { X } from "lucide-react";

type FormDialogProps = Readonly<{
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  maxWidth?: "sm" | "md" | "lg";
}>;

export default function FormDialog({
  open,
  onClose,
  title,
  children,
  maxWidth = "md",
}: FormDialogProps) {
  const titleId = useId();
  const dialogRef = useRef<HTMLDialogElement | null>(null);

  useEffect(() => {
    const dlg = dialogRef.current;
    if (!dlg) return;
    if (open && !dlg.open) {
      try {
        dlg.showModal();
      } catch {
        // ignore if already open
      }
    }
    return () => {
      if (dlg?.open) dlg.close();
    };
  }, [open]);

  if (!open) return null;

  const maxWidthClass = {
    sm: "max-w-md",
    md: "max-w-lg",
    lg: "max-w-3xl",
  }[maxWidth];

  return (
    <>
      <dialog
        ref={dialogRef}
        aria-labelledby={titleId}
        onClose={onClose}
        className={`rounded-2xl w-[calc(100%-2rem)] ${maxWidthClass} p-0 bg-transparent shadow-none overflow-visible`}
      >
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xl shadow-slate-900/20 w-full overflow-hidden">
          <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
            <h2
              id={titleId}
              className="text-base font-semibold text-slate-900 tracking-tight"
            >
              {title}
            </h2>
            <button
              type="button"
              className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
              onClick={() => {
                dialogRef.current?.close();
                onClose();
              }}
              aria-label="Close dialog"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="p-6 max-h-[80vh] overflow-y-auto">{children}</div>
        </div>
      </dialog>
      <style>{`
        dialog {
          position: fixed;
          top: 50%;
          left: 50%;
          transform: translate(-50%, -50%);
          margin: 0;
        }
        dialog::backdrop {
          background: rgba(15, 23, 42, 0.55);
          backdrop-filter: blur(4px);
        }
      `}</style>
    </>
  );
}
