"use client";

import React, { useEffect, useId, useRef, useState } from "react";
import { X } from "lucide-react";
import { updateOrder } from "@/api/order/orders";
import type { Order, UpdateOrderPayload, OrderStatus } from "@/types/order";

type Props = Readonly<{
  open: boolean;
  order: Order | null;
  onClose: () => void;
  onUpdated: () => void | Promise<void>;
}>;
const ORDER_STATUSES: OrderStatus[] = [
  "pending",
  "paid",
  "shipped",
  "completed",
  "canceled",
];

export default function EditOrderForm({
  open,
  order,
  onClose,
  onUpdated,
}: Props) {
  const uid = useId();
  const titleId = `${uid}-title`;
  const nameId = `${uid}-name`;
  const statusId = `${uid}-status`;
  const dialogRef = useRef<HTMLDialogElement | null>(null);

  const [name, setName] = useState("");
  const [status, setStatus] = useState<OrderStatus>("pending");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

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
    if (order) {
      setName(order.name || "");
      setStatus(order.status || "pending");
    }
  }, [order, open]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!order) return;

    setSaving(true);
    setError("");

    const payload: UpdateOrderPayload = {
      name: name,
      status: status,
    };

    try {
      const token = localStorage.getItem("token") || undefined;

      await updateOrder(order.id, payload, token);

      onClose();
      await onUpdated();
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "Failed to update order";
      setError(message);
    } finally {
      setSaving(false);
    }
  };

  if (!open || !order) return null;

  // 6. JSX (หน้าตา) ของ Modal
  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      onClose={onClose}
      className="rounded-lg w-full max-w-lg p-0 bg-transparent shadow-none"
    >
      <div className="bg-white rounded-lg shadow-xl w-full relative">
        {/* ปุ่มปิด (X) */}
        <button
          className="absolute top-3 right-3 text-gray-400 hover:text-gray-600"
          onClick={() => {
            dialogRef.current?.close();
            onClose();
          }}
          aria-label="Close"
        >
          <X className="w-6 h-6" />
        </button>

        <div className="p-6">
          <h2 id={titleId} className="text-xl font-bold mb-6 text-gray-900">
            Edit Order (ID: {order.id.substring(0, 8)}...)
          </h2>

          <form onSubmit={handleSubmit}>
            <div className="space-y-4">
              {/* ช่องแก้ Order Name (เหมือน Create) */}
              <div>
                <label htmlFor={nameId} className="block text-gray-700 mb-1">
                  Order Name
                </label>
                <input
                  id={nameId}
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full border rounded px-3 py-2 text-gray-900"
                  required
                />
              </div>

              {/* vvvv นี่คือ Dropdown ที่คุณต้องการ vvvv */}
              <div>
                <label htmlFor={statusId} className="block text-gray-700 mb-1">
                  Status
                </label>
                <select
                  id={statusId}
                  value={status}
                  onChange={(e) => setStatus(e.target.value as OrderStatus)}
                  className="w-full border rounded px-3 py-2 text-gray-900 bg-white capitalize"
                >
                  {ORDER_STATUSES.map((s) => (
                    <option key={s} value={s} className="capitalize">
                      {s}
                    </option>
                  ))}
                </select>
              </div>
              {/* ^^^^ ----------------------------- ^^^^ */}

              {/* (คุณสามารถเพิ่มช่องแก้ไข User Name หรืออื่นๆ ที่นี่) */}

              {error && <div className="text-red-600 text-sm">{error}</div>}
            </div>

            {/* ปุ่ม Cancel และ Save */}
            <div className="flex justify-end space-x-3 mt-6">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 border rounded text-gray-700 hover:bg-gray-50"
                disabled={saving}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50"
                disabled={saving}
              >
                {saving ? "Saving..." : "Save Changes"}
              </button>
            </div>
          </form>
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
