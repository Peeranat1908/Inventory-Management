"use client";

import { Download } from "lucide-react";
import type { Product } from "@/types/product";
import React from "react";

type Props = Readonly<{
  products: Product[];
  categoryNameById: Record<string, string>;
  supplierNameById: Record<string, string>;
  filename?: string;
  className?: string;
}>;

type CsvCell = string | number | null | undefined;

function toCSV(headers: string[], rows: CsvCell[][]): string {
  const esc = (v: any) => {
    const s = v == null ? "" : String(v);
    if (/[",\n]/.test(s)) return `"${s.replace(/"/g, '""')}"`;
    return s;
  };
  const lines = [
    headers.map(esc).join(","),
    ...rows.map((r: any) => r.map(esc).join(",")),
  ];
  return "\uFEFF" + lines.join("\n"); // BOM for Excel
}

export default function ProductExportButton({
  products,
  categoryNameById,
  supplierNameById,
  filename = `products_${new Date().toISOString().slice(0, 10)}.csv`,
  className = "inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-medium border border-slate-200 rounded-xl bg-white text-slate-700 hover:bg-slate-50 transition cursor-pointer",
}: Props) {
  const onClick = React.useCallback(() => {
    const headers = [
      "Product",
      "Product ID",
      "Category",
      "Quantity",
      "Price",
      "Supplier",
    ];
    const rows = products.map((p) => [
      p.name ?? "",
      (p as any).id ?? (p as any).product_id ?? "",
      p.category_id ? categoryNameById[p.category_id] ?? "" : "",
      p.unit ?? 0,
      p.price_per_unit ?? 0,
      p.supplier_id ? supplierNameById[p.supplier_id] ?? "" : "",
    ]);
    const csv = toCSV(headers, rows);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }, [products, categoryNameById, supplierNameById, filename]);

  return (
    <button
      onClick={onClick}
      className={className}
      title="Export current table to CSV"
    >
      <Download className="h-4 w-4 mr-2" />
      Export
    </button>
  );
}
