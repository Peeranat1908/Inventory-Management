"use client";

import FormDialog from "@/components/shared/form-dialog";
import type { Supplier } from "@/types/supplier";

function fmtDate(v?: string | null) {
  if (!v) return "—";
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
  if (!open || !supplier) return null;

  return (
    <FormDialog
      open={open}
      onClose={onClose}
      title="Supplier Details"
      maxWidth="sm"
    >
      <div className="space-y-4 text-sm">
        <div>
          <div className="text-xs font-medium text-zinc-500">Supplier name</div>
          <div className="text-zinc-950 font-medium mt-0.5">
            {supplier.name}
          </div>
        </div>
        <div>
          <div className="text-xs font-medium text-zinc-500">Supplier ID</div>
          <div className="text-zinc-600 text-xs font-mono-num break-all mt-0.5">
            {supplier.id}
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <div className="text-xs font-medium text-zinc-500">Phone</div>
            <div className="text-zinc-900 font-mono-num text-xs mt-0.5">
              {supplier.phone || "—"}
            </div>
          </div>
          <div>
            <div className="text-xs font-medium text-zinc-500">Email</div>
            <div className="text-[#337bb3] text-sm mt-0.5">
              {supplier.email || "—"}
            </div>
          </div>
        </div>
        <div>
          <div className="text-xs font-medium text-zinc-500">Address</div>
          <div className="text-zinc-800 whitespace-pre-wrap mt-0.5">
            {supplier.address || "—"}
          </div>
        </div>
        {supplier.created_at && (
          <div className="grid grid-cols-2 gap-4 pt-3 border-t border-zinc-100 text-xs">
            <div>
              <div className="text-zinc-500">Created</div>
              <div className="text-zinc-700 font-mono-num mt-0.5">
                {fmtDate(supplier.created_at)}
              </div>
            </div>
            <div>
              <div className="text-zinc-500">Updated</div>
              <div className="text-zinc-700 font-mono-num mt-0.5">
                {fmtDate(supplier.updated_at)}
              </div>
            </div>
          </div>
        )}

        <div className="flex justify-end pt-4 border-t border-zinc-200">
          <button
            type="button"
            onClick={onClose}
            className="px-3.5 py-1.5 text-xs font-medium border border-zinc-200 rounded-md text-zinc-700 hover:bg-zinc-50 transition cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </FormDialog>
  );
}
