"use client";

import { Eye, Edit, Trash2 } from "lucide-react";
import type { Product } from "@/types/product";

type Props = Readonly<{
  products: Product[];
  categoryNameById: Record<string, string>;
  supplierNameById: Record<string, string>;
  onView: (p: Product) => void;
  onEdit: (p: Product) => void;
  onDelete: (id: string) => void;
}>;

export default function ProductList({
  products,
  categoryNameById,
  supplierNameById,
  onView,
  onEdit,
  onDelete,
}: Props) {
  const formatCurrency = (n: number) =>
    new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(n);

  if (!products || products.length === 0) {
    return (
      <tbody>
        <tr>
          <td colSpan={7} className="p-8 text-center text-slate-500">
            No products
          </td>
        </tr>
      </tbody>
    );
  }

  return (
    <tbody className="divide-y divide-slate-100">
      {products.map((product) => {
        const qty = product.unit ?? 0;
        const stockBadge =
          qty < 10
            ? "bg-rose-50 text-rose-700 ring-1 ring-inset ring-rose-200"
            : qty < 20
              ? "bg-amber-50 text-amber-700 ring-1 ring-inset ring-amber-200"
              : "bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-200";

        const catName = product.category_id
          ? categoryNameById[product.category_id]
          : undefined;

        return (
          <tr
            key={product.id}
            className="hover:bg-slate-50/80 transition-colors"
          >
            {/* Product */}
            <td className="py-3.5 px-6">
              <button
                type="button"
                className="text-left font-semibold text-slate-900 hover:text-indigo-600 transition-colors cursor-pointer"
                onClick={() => onView(product)}
                title="View Product"
              >
                {product.name}
              </button>
            </td>

            {/* Product ID */}
            <td
              className="py-3.5 px-4 text-xs text-slate-500 font-mono-num"
              title={product.id}
            >
              {product.id.length > 12
                ? `${product.id.slice(0, 8)}...`
                : product.id}
            </td>

            {/* Category */}
            <td className="py-3.5 px-4">
              {catName ? (
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-slate-100 text-slate-700">
                  {catName}
                </span>
              ) : (
                <span className="text-slate-400">—</span>
              )}
            </td>

            {/* Quantity */}
            <td className="py-3.5 px-4">
              <span
                className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold font-mono-num ${stockBadge}`}
              >
                {qty.toLocaleString()}
              </span>
            </td>

            {/* Price */}
            <td className="py-3.5 px-4 font-medium text-slate-800 font-mono-num">
              {typeof product.price_per_unit === "number"
                ? formatCurrency(product.price_per_unit)
                : "—"}
            </td>

            {/* Supplier */}
            <td className="py-3.5 px-4 text-slate-600">
              {product.supplier_id
                ? supplierNameById[product.supplier_id] ?? "—"
                : "—"}
            </td>

            {/* Actions */}
            <td className="py-3.5 px-6">
              <div className="flex items-center justify-end gap-1.5">
                <button
                  type="button"
                  className="p-1.5 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
                  title="View"
                  onClick={() => onView(product)}
                >
                  <Eye className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  className="p-1.5 text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors cursor-pointer"
                  title="Edit"
                  onClick={() => onEdit(product)}
                >
                  <Edit className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  className="p-1.5 text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                  title="Delete"
                  onClick={() => onDelete(product.id)}
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </td>
          </tr>
        );
      })}
    </tbody>
  );
}
