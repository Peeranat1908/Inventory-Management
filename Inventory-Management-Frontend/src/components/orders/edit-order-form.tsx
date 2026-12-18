"use client";

import React, { useEffect, useId, useState } from "react";
import FormDialog from "@/components/shared/form-dialog";
import FormActions from "@/components/shared/form-actions";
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
  const nameId = `${uid}-name`;
  const statusId = `${uid}-status`;

  const [name, setName] = useState("");
  const [status, setStatus] = useState<OrderStatus>("pending");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (order) {
      setName(order.name || "");
      setStatus(order.status || "pending");
      setError("");
    }
  }, [order, open]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!order) return;

    setSaving(true);
    setError("");

    const payload: UpdateOrderPayload = {
      name,
      status,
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

  return (
    <FormDialog
      open={open}
      onClose={onClose}
      title={`Edit Order (${order.id.slice(0, 8)})`}
      maxWidth="sm"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="rounded-md bg-red-50 border border-red-200 px-3 py-2 text-xs text-red-700">
            {error}
          </div>
        )}

        <div>
          <label
            htmlFor={nameId}
            className="block text-xs font-medium text-zinc-700 mb-1.5"
          >
            Order name
          </label>
          <input
            id={nameId}
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full px-3 py-2 text-sm bg-white border border-zinc-300 rounded-md text-zinc-950 focus:outline-none focus:border-[#337bb3] focus:ring-2 focus:ring-[#337bb3]/15 transition"
            required
          />
        </div>

        <div>
          <label
            htmlFor={statusId}
            className="block text-xs font-medium text-zinc-700 mb-1.5"
          >
            Status
          </label>
          <select
            id={statusId}
            value={status}
            onChange={(e) => setStatus(e.target.value as OrderStatus)}
            className="w-full px-3 py-2 text-sm bg-white border border-zinc-300 rounded-md text-zinc-950 capitalize focus:outline-none focus:border-[#337bb3] focus:ring-2 focus:ring-[#337bb3]/15 transition"
          >
            {ORDER_STATUSES.map((s) => (
              <option key={s} value={s} className="capitalize">
                {s}
              </option>
            ))}
          </select>
        </div>

        <FormActions
          onCancel={onClose}
          saving={saving}
          submitLabel="Save changes"
        />
      </form>
    </FormDialog>
  );
}
