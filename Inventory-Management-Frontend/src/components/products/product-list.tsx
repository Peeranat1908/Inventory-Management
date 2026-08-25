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
          <td colSpan={7} className="p-8 text-center text-gray-500">
            No products
          </td>
        </tr>
      </tbody>
    );
  }

  return (
    <tbody>
      {products.map((product) => (
        <tr key={product.id} className="border-b last:border-b-0">
          {/* Product */}
          <td className="py-4 px-4 text-black">
            <button
              type="button"
              className="text-left hover:underline"
              onClick={() => onView(product)}
              title="View Product"
            >
              {product.name}
            </button>
          </td>

          {/* Product ID */}
          <td className="py-4 px-4 text-black">{product.id}</td>

          {/* Category */}
          <td className="py-4 px-4 text-black">
            {product.category_id
              ? categoryNameById[product.category_id] ?? "-"
              : "-"}
          </td>

          <td className="py-4 px-4 text-black">{product.unit ?? 0}</td>
          <td className="py-4 px-4 text-black">
            {typeof product.price_per_unit === "number"
              ? formatCurrency(product.price_per_unit)
              : "-"}
          </td>

          {/* Supplier */}
          <td className="py-4 px-4 text-black">
            {product.supplier_id
              ? supplierNameById[product.supplier_id] ?? "-"
              : "-"}
          </td>

          {/* Actions */}
          <td className="py-4 px-4">
            <div className="flex items-center space-x-3">
              <button
                type="button"
                className="p-1 text-gray-700 hover:bg-gray-200 rounded"
                title="View"
                onClick={() => onView(product)}
              >
                <Eye className="h-4 w-4" />
              </button>
              <button
                type="button"
                className="p-1 text-blue-600 hover:bg-blue-200 rounded"
                title="Edit"
                onClick={() => onEdit(product)}
              >
                <Edit className="h-4 w-4" />
              </button>
              <button
                type="button"
                className="p-1 text-red-600 hover:bg-red-200 rounded"
                title="Delete"
                onClick={() => onDelete(product.id)}
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </td>
        </tr>
      ))}
    </tbody>
  );
}
