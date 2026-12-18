"use client";

import { useState, useMemo, useEffect } from "react";
import FormDialog from "@/components/shared/form-dialog";
import type { Order } from "@/types/order";
import type { Product } from "@/types/product";
import { statusStyles } from "@/types/orderstatus";

type Props = {
  open: boolean;
  order: Order | null;
  onClose: () => void;
  productMap: Map<string, Product>;
};

function fmtDate(v?: string | null) {
  if (!v) return "—";
  const d = new Date(v);
  return isNaN(d.getTime()) ? String(v) : d.toLocaleString();
}

const formatCurrency = (amount: number) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(amount);

const ITEMS_PER_PAGE = 5;

function toNum(v: unknown): number {
  let n: number;
  if (typeof v === "number") {
    n = v;
  } else if (typeof v === "string") {
    n = parseFloat(v);
  } else {
    n = NaN;
  }
  return Number.isFinite(n) ? n : 0;
}

function getPid(x: unknown): string {
  if (typeof x === "string") return x;
  if (x && typeof x === "object") {
    const it = x as any;
    return String(it?.product_id ?? it?.productId ?? it?.id ?? "");
  }
  return "";
}

function getQty(x: unknown): number {
  if (x && typeof x === "object") {
    const it = x as any;
    const q = toNum(it?.quantity ?? it?.qty ?? 1);
    return q > 0 ? q : 1;
  }
  return 1;
}

function candidateName(x: unknown, prod?: Product): string | undefined {
  if (x && typeof x === "object") {
    const it = x as any;
    const n = it?.name ?? it?.product_name;
    if (n) return String(n);
  }
  return prod?.name ?? undefined;
}

function computeUnitPrice(
  x: unknown,
  prod: Product | undefined,
  qty: number
): number {
  const it = x && typeof x === "object" ? (x as any) : undefined;
  let price = toNum(it?.price_per_unit ?? it?.unit_price ?? it?.price);
  if (price <= 0)
    price = toNum((prod as any)?.price_per_unit ?? (prod as any)?.price);
  if (price <= 0) {
    const total = toNum(it?.total ?? it?.line_total);
    if (total > 0 && qty > 0) price = total / qty;
  }
  return price > 0 ? price : 0;
}

function normalizeProducts(order: Order | null | undefined): unknown[] {
  if (!order || !Array.isArray((order as any).products)) return [];
  return (order as any).products as unknown[];
}

function aggregateLineItems(list: unknown[], productMap: Map<string, Product>) {
  const agg = new Map<string, { qty: number; name?: string; price?: number }>();
  for (const it of list) {
    const pid = getPid(it);
    if (!pid) continue;
    const prod = productMap.get(pid);
    const name = candidateName(it, prod);
    const qty = getQty(it);
    const price = computeUnitPrice(it, prod, qty);

    const cur = agg.get(pid) || { qty: 0, name, price };
    cur.qty += qty;
    if (!cur.name && name) cur.name = name;
    if ((!cur.price || cur.price <= 0) && price > 0) cur.price = price;
    agg.set(pid, cur);
  }

  return Array.from(agg.entries()).map(([pid, v]) => {
    const unitPrice = toNum(v.price);
    return {
      id: pid,
      name: v.name || "Unknown Product",
      quantity: v.qty,
      pricePerUnit: unitPrice,
      total: v.qty * unitPrice,
    };
  });
}

export default function OrderDetail({
  open,
  order,
  onClose,
  productMap,
}: Readonly<Props>) {
  const [currentPage, setCurrentPage] = useState(1);

  const lineItems = useMemo(() => {
    const list = normalizeProducts(order);
    if (list.length === 0) return [];
    return aggregateLineItems(list, productMap);
  }, [order, productMap]);

  const totalPages = Math.max(1, Math.ceil(lineItems.length / ITEMS_PER_PAGE));

  const paginatedLineItems = lineItems.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  );

  useEffect(() => {
    if (open) {
      setCurrentPage(1);
    }
  }, [open, order]);

  if (!open || !order) return null;

  return (
    <FormDialog
      open={open}
      onClose={onClose}
      title="Order Details"
      maxWidth="lg"
    >
      <div className="space-y-5 text-sm">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <div className="text-xs font-medium text-zinc-500">Order name</div>
            <div className="text-zinc-950 font-medium mt-0.5">{order.name}</div>
          </div>
          <div>
            <div className="text-xs font-medium text-zinc-500">Customer</div>
            <div className="text-zinc-900 mt-0.5">
              {order.user_name || "—"}
            </div>
          </div>
          <div>
            <div className="text-xs font-medium text-zinc-500">Order ID</div>
            <div className="text-zinc-600 text-xs font-mono-num break-all mt-0.5">
              {order.id}
            </div>
          </div>
          <div>
            <div className="text-xs font-medium text-zinc-500">Status</div>
            <div className="mt-1">
              <span
                className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium capitalize ${
                  statusStyles[order.status ?? "pending"]
                }`}
              >
                {order.status || "pending"}
              </span>
            </div>
          </div>
          <div>
            <div className="text-xs font-medium text-zinc-500">Created</div>
            <div className="text-zinc-700 text-xs font-mono-num mt-0.5">
              {fmtDate(order.created_at)}
            </div>
          </div>
          <div>
            <div className="text-xs font-medium text-zinc-500">Total cost</div>
            <div className="text-zinc-950 font-semibold font-mono-num text-base mt-0.5">
              {formatCurrency(order.total_cost || 0)}
            </div>
          </div>
        </div>

        <div className="border border-zinc-200 rounded-md overflow-hidden">
          <div className="px-4 py-2.5 bg-zinc-50 border-b border-zinc-200 text-xs font-semibold text-zinc-700">
            Order items ({lineItems.length})
          </div>
          {lineItems.length === 0 ? (
            <div className="p-6 text-center text-xs text-zinc-500">
              No items in this order.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full text-sm">
                <thead className="bg-zinc-50/50 border-b border-zinc-100 text-[11px] font-medium uppercase tracking-wider text-zinc-500">
                  <tr>
                    <th className="py-2 px-4 text-left">Product</th>
                    <th className="py-2 px-4 text-right">Qty</th>
                    <th className="py-2 px-4 text-right">Unit price</th>
                    <th className="py-2 px-4 text-right">Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100">
                  {paginatedLineItems.map((item) => (
                    <tr key={item.id}>
                      <td className="py-2.5 px-4 text-zinc-900 font-medium">
                        {item.name}
                      </td>
                      <td className="py-2.5 px-4 text-zinc-700 text-right font-mono-num">
                        {item.quantity}
                      </td>
                      <td className="py-2.5 px-4 text-zinc-700 text-right font-mono-num">
                        {formatCurrency(item.pricePerUnit)}
                      </td>
                      <td className="py-2.5 px-4 text-zinc-950 text-right font-medium font-mono-num">
                        {formatCurrency(item.total)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {totalPages > 1 && (
            <div className="flex justify-between items-center px-4 py-2.5 border-t border-zinc-200 bg-zinc-50/50 text-xs">
              <button
                type="button"
                className="px-2.5 py-1 border border-zinc-200 rounded bg-white text-zinc-700 disabled:opacity-40 cursor-pointer"
                disabled={currentPage === 1}
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              >
                Prev
              </button>
              <span className="text-zinc-500 font-mono-num">
                {currentPage} / {totalPages}
              </span>
              <button
                type="button"
                className="px-2.5 py-1 border border-zinc-200 rounded bg-white text-zinc-700 disabled:opacity-40 cursor-pointer"
                disabled={currentPage === totalPages}
                onClick={() =>
                  setCurrentPage((p) => Math.min(totalPages, p + 1))
                }
              >
                Next
              </button>
            </div>
          )}
        </div>

        <div className="flex justify-end pt-3 border-t border-zinc-200">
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
