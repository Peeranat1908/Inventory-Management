"use client";

import { useEffect, useId, useRef } from "react";
import { Product } from "@/types/product";

function fmtDate(v?: string | null) {
  if (!v) return "-";
  const d = new Date(v);
  return isNaN(d.getTime()) ? String(v) : d.toLocaleString();
}

type ProductDetailProps = Readonly<{
  open: boolean;
  product: Product | null;
  onClose: () => void;
  categoryName?: string;
  supplierName?: string;
}>;

export default function ProductDetail({
  open,
  product,
  onClose,
  categoryName,
  supplierName,
}: ProductDetailProps) {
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

  if (!open || !product) return null;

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
            Product Details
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
            <div className="text-gray-900">{product.name}</div>
          </div>
          <div>
            <div className="font-medium text-gray-500">Product ID</div>
            <div className="text-gray-900 break-all">{product.id}</div>
          </div>
          <div>
            <div className="font-medium text-gray-500">Category</div>
            <div className="text-gray-900">
              {categoryName || product.category_id || "-"}
            </div>
          </div>
          <div>
            <div className="font-medium text-gray-500">Quantity</div>
            <div className="text-gray-900">{product.unit}</div>
          </div>
          <div>
            <div className="font-medium text-gray-500">Price</div>
            <div className="text-gray-900">
              ${Number(product.price_per_unit || 0).toLocaleString()}
            </div>
          </div>
          <div>
            <div className="font-medium text-gray-500">Supplier</div>
            <div className="text-gray-900">
              {supplierName || product.supplier_id || "-"}
            </div>
          </div>
          <div>
            <div className="font-medium text-gray-500">Description</div>
            <div className="text-gray-900 whitespace-pre-wrap">
              {product.description || "-"}
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4 pt-2">
            <div>
              <div className="font-medium text-gray-500">Created At</div>
              <div className="text-gray-900">{fmtDate(product.created_at)}</div>
            </div>
            <div>
              <div className="font-medium text-gray-500">Updated At</div>
              <div className="text-gray-900">{fmtDate(product.updated_at)}</div>
            </div>
          </div>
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
