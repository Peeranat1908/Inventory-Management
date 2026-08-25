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
        className={`rounded-lg w-full ${maxWidthClass} p-0 bg-transparent shadow-none`}
      >
        <div className="bg-white rounded-lg shadow-xl w-full relative">
          <button
            className="absolute top-2 right-2 text-gray-400 hover:text-gray-600 z-10"
            onClick={() => {
              dialogRef.current?.close();
              onClose();
            }}
            aria-label="Close dialog"
          >
            <X className="w-6 h-6" />
          </button>
          <div className="p-6">
            <h2 id={titleId} className="text-xl font-bold mb-4 text-gray-900">
              {title}
            </h2>
            {children}
          </div>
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
          background: rgba(0, 0, 0, 0.5);
        }
      `}</style>
    </>
  );
}
