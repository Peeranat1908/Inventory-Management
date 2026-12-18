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
        className={`rounded-lg w-[calc(100%-2rem)] ${maxWidthClass} p-0 bg-transparent shadow-none overflow-visible`}
      >
        <div className="bg-white rounded-lg border border-zinc-200 shadow-lg w-full overflow-hidden">
          <div className="flex items-center justify-between px-5 py-3.5 border-b border-zinc-200">
            <h2
              id={titleId}
              className="text-sm font-semibold text-zinc-950 tracking-tight"
            >
              {title}
            </h2>
            <button
              type="button"
              className="p-1 text-zinc-400 hover:text-zinc-700 hover:bg-zinc-100 rounded transition-colors cursor-pointer"
              onClick={() => {
                dialogRef.current?.close();
                onClose();
              }}
              aria-label="Close dialog"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="p-5 max-h-[80vh] overflow-y-auto">{children}</div>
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
          background: rgba(9, 9, 11, 0.4);
        }
      `}</style>
    </>
  );
}
