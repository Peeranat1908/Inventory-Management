"use client";

import React from "react";
import { Download } from "lucide-react";
import type { Order } from "@/types/order";

type CsvCell = string | number | null | undefined;

function toCSV(headers: string[], rows: CsvCell[][]): string {
  const esc = (v: any) => {
    const s = v == null ? "" : String(v);
    return /[",\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  const lines = [
    headers.map(esc).join(","),
    ...rows.map((r) => r.map(esc).join(",")),
  ];
  return "\uFEFF" + lines.join("\n");
}

function pickLineItems(o: any): any[] {
  const arr = o?.items ?? o?.order_items ?? o?.products ?? [];
  return Array.isArray(arr) ? arr : [];
}

function getPid(x: any): string {
  return typeof x === "string"
    ? x
    : String(x?.product_id ?? x?.productId ?? x?.id ?? "");
}

function getQty(x: any): number {
  const raw = typeof x === "object" ? x?.quantity ?? x?.qty : 1;
  let n: number;
  if (typeof raw === "number") {
    n = raw;
  } else if (typeof raw === "string") {
    n = parseFloat(raw);
  } else {
    n = 1;
  }
  if (!Number.isFinite(n) || n <= 0) return 1;
  return n;
}

type Props = Readonly<{
  orders: Order[];
  productNameById?: Record<string, string>;
  filename?: string;
  className?: string;
}>;

export default function OrderExportButton({
  orders,
  productNameById,
  filename = `orders_${new Date().toISOString().slice(0, 10)}.csv`,
  className = "inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-medium border border-slate-200 rounded-xl bg-white text-slate-700 hover:bg-slate-50 transition cursor-pointer",
}: Props) {
  const onClick = React.useCallback(() => {
    const headers = [
      "Order ID",
      "Order Name",
      "Status",
      "Date",
      "Customer Name",
      "Items Count",
      "Products",
    ];

    const rows: CsvCell[][] = orders.map((o: any) => {
      const items = pickLineItems(o);

      const map = new Map<string, { qty: number; name?: string }>();
      for (const it of items) {
        const pid = getPid(it);
        if (!pid) continue;
        const nameCandidate =
          (typeof it === "object" && (it.name || it.product_name)) ||
          productNameById?.[pid];

        const prev = map.get(pid) || { qty: 0, name: nameCandidate };
        prev.qty += getQty(it);
        if (!prev.name && nameCandidate) prev.name = nameCandidate;
        map.set(pid, prev);
      }

      const productsMultiline = Array.from(map.entries())
        .map(([pid, v]) => `${v.name || pid} x ${v.qty}`)
        .join("\n");

      const dateText = o.updated_at || o.created_at || "";
      return [
        o.id ?? "",
        o.name ?? "",
        o.status ?? "pending",
        dateText ? new Date(dateText).toLocaleString() : "",
        o.user_name ?? "",
        items.length,
        productsMultiline,
      ];
    });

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
  }, [orders, productNameById, filename]);

  return (
    <button
      onClick={onClick}
      className={className}
      title="Export orders to CSV"
    >
      <Download className="h-4 w-4 mr-2" />
      Export
    </button>
  );
}
