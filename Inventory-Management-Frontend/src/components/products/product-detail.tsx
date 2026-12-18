"use client";

import FormDialog from "@/components/shared/form-dialog";
import { Product } from "@/types/product";

function fmtDate(v?: string | null) {
  if (!v) return "—";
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
  if (!open || !product) return null;

  return (
    <FormDialog
      open={open}
      onClose={onClose}
      title="Product Details"
      maxWidth="md"
    >
      <div className="space-y-4 text-sm">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <div className="text-xs font-medium text-zinc-500">Name</div>
            <div className="text-zinc-950 font-medium mt-0.5">
              {product.name}
            </div>
          </div>
          <div>
            <div className="text-xs font-medium text-zinc-500">Category</div>
            <div className="text-zinc-900 mt-0.5">
              {categoryName || product.category_id || "—"}
            </div>
          </div>
          <div>
            <div className="text-xs font-medium text-zinc-500">Stock</div>
            <div className="text-zinc-950 font-semibold font-mono-num mt-0.5">
              {product.unit} units
            </div>
          </div>
          <div>
            <div className="text-xs font-medium text-zinc-500">Unit price</div>
            <div className="text-zinc-950 font-semibold font-mono-num mt-0.5">
              ${Number(product.price_per_unit || 0).toLocaleString()}
            </div>
          </div>
          <div>
            <div className="text-xs font-medium text-zinc-500">Supplier</div>
            <div className="text-zinc-900 mt-0.5">
              {supplierName || product.supplier_id || "—"}
            </div>
          </div>
          <div>
            <div className="text-xs font-medium text-zinc-500">Product ID</div>
            <div className="text-zinc-600 text-xs font-mono-num break-all mt-0.5">
              {product.id}
            </div>
          </div>
        </div>

        <div className="pt-3 border-t border-zinc-100">
          <div className="text-xs font-medium text-zinc-500">Description</div>
          <div className="text-zinc-800 whitespace-pre-wrap mt-1 text-sm">
            {product.description || "—"}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 pt-3 border-t border-zinc-100 text-xs">
          <div>
            <div className="text-zinc-500">Created</div>
            <div className="text-zinc-700 font-mono-num mt-0.5">
              {fmtDate(product.created_at)}
            </div>
          </div>
          <div>
            <div className="text-zinc-500">Updated</div>
            <div className="text-zinc-700 font-mono-num mt-0.5">
              {fmtDate(product.updated_at)}
            </div>
          </div>
        </div>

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
