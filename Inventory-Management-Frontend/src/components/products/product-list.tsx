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
          <td colSpan={7} className="p-8 text-center text-zinc-500 text-xs">
            No products
          </td>
        </tr>
      </tbody>
    );
  }

  return (
    <tbody className="divide-y divide-zinc-100">
      {products.map((product) => {
        const qty = product.unit ?? 0;
        const stockBadge =
          qty < 10
            ? "bg-red-50 text-red-700 border border-red-200/80"
            : qty < 20
              ? "bg-amber-50 text-amber-800 border border-amber-200/80"
              : "bg-zinc-100 text-zinc-800";

        const catName = product.category_id
          ? categoryNameById[product.category_id]
          : undefined;

        return (
          <tr
            key={product.id}
            className="hover:bg-zinc-50/80 transition-colors"
          >
            <td className="py-3 px-5">
              <button
                type="button"
                className="text-left font-medium text-zinc-950 hover:text-[#337bb3] transition-colors cursor-pointer"
                onClick={() => onView(product)}
                title="View Product"
              >
                {product.name}
              </button>
            </td>

            <td
              className="py-3 px-4 text-xs text-zinc-400 font-mono-num"
              title={product.id}
            >
              {product.id.length > 10 ? product.id.slice(0, 8) : product.id}
            </td>

            <td className="py-3 px-4 text-xs text-zinc-600">
              {catName || "—"}
            </td>

            <td className="py-3 px-4">
              <span
                className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium font-mono-num ${stockBadge}`}
              >
                {qty.toLocaleString()}
              </span>
            </td>

            <td className="py-3 px-4 text-zinc-800 font-mono-num text-sm">
              {typeof product.price_per_unit === "number"
                ? formatCurrency(product.price_per_unit)
                : "—"}
            </td>

            <td className="py-3 px-4 text-zinc-600 text-sm">
              {product.supplier_id
                ? supplierNameById[product.supplier_id] ?? "—"
                : "—"}
            </td>

            <td className="py-3 px-5">
              <div className="flex items-center justify-end gap-1">
                <button
                  type="button"
                  className="p-1.5 text-zinc-500 hover:text-zinc-900 hover:bg-zinc-100 rounded transition-colors cursor-pointer"
                  title="View"
                  onClick={() => onView(product)}
                >
                  <Eye className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  className="p-1.5 text-[#337bb3] hover:bg-[#eef5fa] rounded transition-colors cursor-pointer"
                  title="Edit"
                  onClick={() => onEdit(product)}
                >
                  <Edit className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  className="p-1.5 text-zinc-500 hover:text-red-600 hover:bg-red-50 rounded transition-colors cursor-pointer"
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
