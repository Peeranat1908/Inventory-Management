"use client";

import { useEffect, useId, useRef } from "react";
import type { Supplier } from "@/types/supplier";

function fmtDate(v?: string | null) {
  if (!v) return "-";
  const d = new Date(v);
  return isNaN(d.getTime()) ? String(v) : d.toLocaleString();
}

type SupplierDetailProps = Readonly<{
  open: boolean;
  supplier: Supplier | null;
  onClose: () => void;
}>;

export default function SupplierDetail({
  open,
  supplier,
  onClose,
}: SupplierDetailProps) {
  const titleId = useId();
  const dialogRef = useRef<HTMLDialogElement | null>(null);

  useEffect(() => {
    const dlg = dialogRef.current;
    if (!dlg) return;
    if (open && !dlg.open) {
      try {
        dlg.showModal();
      } catch {}
    }
    return () => {
      if (dlg?.open) dlg.close();
    };
  }, [open]);

  if (!open || !supplier) return null;

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      onClose={onClose}
      className="rounded-lg w-full max-w-lg p-0 bg-transparent shadow-none"
    >
      <div className="relative bg-white rounded-lg shadow-xl w-full p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 id={titleId} className="text-lg font-semibold text-black">
            Supplier Details
          </h3>
          <button
            className="text-gray-500 hover:text-gray-700"
            onClick={() => {
              dialogRef.current?.close();
              onClose();
            }}
            aria-label="Close"
          >
            ✕
          </button>
        </div>

        <div className="space-y-3 text-sm text-gray-700">
          <div>
            <div className="font-medium text-gray-500">Name</div>
            <div className="text-gray-900">{supplier.name}</div>
          </div>
          <div>
            <div className="font-medium text-gray-500">Supplier ID</div>
            <div className="text-gray-900 break-all">{supplier.id}</div>
          </div>
          <div>
            <div className="font-medium text-gray-500">Phone</div>
            <div className="text-gray-900">{supplier.phone || "-"}</div>
          </div>
          <div>
            <div className="font-medium text-gray-500">Email</div>
            <div className="text-gray-900">{supplier.email || "-"}</div>
          </div>
          <div>
            <div className="font-medium text-gray-500">Address</div>
            <div className="text-gray-900 whitespace-pre-wrap">
              {supplier.address || "-"}
            </div>
          </div>
          {supplier.created_at && (
            <div className="grid grid-cols-2 gap-4 pt-2">
              <div>
                <div className="font-medium text-gray-500">Created At</div>
                <div className="text-gray-900">
                  {fmtDate(supplier.created_at)}
                </div>
              </div>
              <div>
                <div className="font-medium text-gray-500">Updated At</div>
                <div className="text-gray-900">
                  {fmtDate(supplier.updated_at)}
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="mt-6 flex justify-end">
          <button
            onClick={() => {
              dialogRef.current?.close();
              onClose();
            }}
            className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50"
          >
            Close
          </button>
        </div>
      </div>
      <style>{`
       dialog {
          position: fixed;
          top: 50%;
          left: 50%;
          transform: translate(-50%, -50%);
          margin: 0;
        }
        dialog::backdrop { 
          background: rgba(0,0,0,0.5); 
        }
      `}</style>
    </dialog>
  );
}
