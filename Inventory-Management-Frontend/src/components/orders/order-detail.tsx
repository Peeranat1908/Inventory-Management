"use client";

import { useState, useMemo, useEffect, useId, useRef } from "react";
import { X } from "lucide-react";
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
  if (!v) return "-";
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
  const titleId = useId();
  const dialogRef = useRef<HTMLDialogElement | null>(null);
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

  useEffect(() => {
    if (open) {
      setCurrentPage(1);
    }
  }, [open, order]);

  if (!open || !order) return null;

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      onClose={onClose}
      className="rounded-lg w-full max-w-2xl p-0 bg-transparent shadow-none"
    >
      <div className="relative bg-white rounded-lg shadow-xl w-full">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b">
          <h3 id={titleId} className="text-lg font-semibold text-black">
            Order Details
          </h3>
          <button
            className="text-gray-500 hover:text-gray-700"
            onClick={() => {
              dialogRef.current?.close();
              onClose();
            }}
            aria-label="Close"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body (มี Scrollbar) */}
        <div className="p-6 max-h-[70vh] overflow-y-auto">
          {/* ส่วนข้อมูลหลัก (Order Info) */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-4 text-sm mb-6">
            <div>
              <div className="font-medium text-gray-500">Order Name</div>
              <div className="text-gray-900">{order.name}</div>
            </div>
            <div>
              <div className="font-medium text-gray-500">Customer Name</div>
              <div className="text-gray-900">{order.user_name || "-"}</div>
            </div>
            <div>
              <div className="font-medium text-gray-500">Order ID</div>
              <div className="text-gray-900 break-all">{order.id}</div>
            </div>
            <div>
              <div className="font-medium text-gray-500">Status</div>
              <div className="text-gray-900">
                <span
                  className={`text-xs px-2 py-1 rounded capitalize ${
                    statusStyles[order.status ?? "pending"]
                  }`}
                >
                  {order.status || "pending"}
                </span>
              </div>
            </div>
            <div>
              <div className="font-medium text-gray-500">Created At</div>
              <div className="text-gray-900">{fmtDate(order.created_at)}</div>
            </div>
            <div>
              <div className="font-medium text-gray-500">Total Cost</div>
              <div className="text-gray-900 font-bold text-base">
                {formatCurrency(order.total_cost || 0)}
              </div>
            </div>
          </div>

          {/* ส่วนตารางสินค้า (Order Items) */}
          <div className="border-t pt-4">
            <h4 className="text-base font-semibold text-gray-800 mb-3">
              Order Items
            </h4>
            <div className="space-y-3">
              {lineItems.length === 0 ? (
                <div className="text-gray-500">No items added.</div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="min-w-full text-sm">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="py-2 px-3 text-left font-medium text-gray-600">
                          Product
                        </th>
                        <th className="py-2 px-3 text-right font-medium text-gray-600">
                          Quantity
                        </th>
                        <th className="py-2 px-3 text-right font-medium text-gray-600">
                          Price/Unit
                        </th>
                        <th className="py-2 px-3 text-right font-medium text-gray-600">
                          Total
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y">
                      {paginatedLineItems.map((item) => (
                        <tr key={item.id}>
                          <td className="py-2 px-3 text-gray-900">
                            {item.name}
                          </td>
                          <td className="py-2 px-3 text-gray-800 text-right">
                            {item.quantity}
                          </td>
                          <td className="py-2 px-3 text-gray-800 text-right">
                            {formatCurrency(item.pricePerUnit)}
                          </td>
                          <td className="py-2 px-3 text-gray-900 text-right font-medium">
                            {formatCurrency(item.total)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {/* ส่วน Pagination */}
              {totalPages > 1 && (
                <div className="flex justify-between items-center pt-3 border-t">
                  <button
                    className="px-3 py-1 border rounded bg-gray-100 text-gray-700 disabled:opacity-50 text-sm"
                    disabled={currentPage === 1}
                    onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  >
                    Previous
                  </button>
                  <span className="text-gray-600 text-sm">
                    Page {currentPage} of {totalPages}
                  </span>
                  <button
                    className="px-3 py-1 border rounded bg-gray-100 text-gray-700 disabled:opacity-50 text-sm"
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
          </div>
        </div>

        {/* Footer */}
        <div className="mt-2 p-4 flex justify-end border-t bg-gray-50 rounded-b-lg">
          <button
            onClick={() => {
              dialogRef.current?.close();
              onClose();
            }}
            className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-100 bg-white"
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
