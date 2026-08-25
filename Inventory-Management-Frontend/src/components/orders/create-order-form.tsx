"use client";

import React, { useEffect, useMemo, useState, useId, useRef } from "react";
import { X } from "lucide-react";
import { createOrder } from "@/api/order/orders";
import { getProducts, updateProduct } from "@/api/product/products";

type ProductItem = {
  id: string;
  name: string;
  price_per_unit: number;
  unit: number;
};

type OrderLine = {
  productId: string;
  name: string;
  pricePerUnit: number;
  qty: number;
  available: number;
};

type OrderFormData = {
  id?: string;
  name: string;
  userName: string;
  totalCost: string;
};

type Props = Readonly<{
  open: boolean;
  onClose: () => void;
  onCreated?: (result?: any) => void | Promise<void>;
}>;

export default function AddOrderForm({ open, onClose, onCreated }: Props) {
  const uid = useId();
  const titleId = `${uid}-title`;
  const orderNameId = `${uid}-order-name`;
  const customerNameId = `${uid}-customer-name`;
  const selectorId = `${uid}-product-selector`;
  const totalCostId = `${uid}-total-cost`;
  const statusId = `${uid}-status`;
  const dialogRef = useRef<HTMLDialogElement | null>(null);

  const [form, setForm] = useState<OrderFormData>({
    name: "",
    userName: "",
    totalCost: "",
  });

  const [saving, setSaving] = useState(false);

  const [inventory, setInventory] = useState<ProductItem[]>([]);
  const [lines, setLines] = useState<OrderLine[]>([]);
  const [selectedProductId, setSelectedProductId] = useState<string>("");

  const preventNonNumericKeys = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (["e", "E", "+", "-", ".", ","].includes(e.key)) e.preventDefault();
  };

  const handlePasteDigitsOnly = (e: React.ClipboardEvent<HTMLInputElement>) => {
    const text = e.clipboardData.getData("text");
    if (!/^\d+$/.test(text)) e.preventDefault();
  };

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
    if (!open) return;
    loadProducts();
  }, [open]);

  const loadProducts = async () => {
    try {
      const data = await getProducts();
      const mapped: ProductItem[] = data.map((p: any) => ({
        id: p.id || p.product_id || p.ID || p.productId,
        name: p.name,
        price_per_unit: p.price_per_unit ?? p.pricePerUnit ?? 0,
        unit: p.unit ?? 0,
      }));
      setInventory(mapped);
      if (mapped.length > 0 && !selectedProductId) {
        setSelectedProductId(mapped[0].id);
      }
    } catch (err) {
      console.error(err);
      setInventory([]);
    }
  };

  const handleChange = (field: keyof OrderFormData, value: string) => {
    setForm({ ...form, [field]: value } as OrderFormData);
  };

  const addSelectedProduct = () => {
    if (!selectedProductId) return;
    const prod = inventory.find((p) => p.id === selectedProductId);
    if (!prod) return;
    const existing = lines.find((l) => l.productId === prod.id);
    if (existing) {
      // increment by 1 if available
      if (existing.qty + 1 > existing.available) return;
      setLines((prev) =>
        prev.map((l) =>
          l.productId === prod.id ? { ...l, qty: l.qty + 1 } : l
        )
      );
    } else {
      if (prod.unit <= 0) return;
      setLines((prev) => [
        ...prev,
        {
          productId: prod.id,
          name: prod.name,
          pricePerUnit: prod.price_per_unit,
          qty: 1,
          available: prod.unit,
        },
      ]);
    }
  };

  const updateQty = (productId: string, qty: number) => {
    setLines((prev) =>
      prev.map((l) =>
        l.productId === productId
          ? { ...l, qty: Math.max(0, Math.min(qty, l.available)) }
          : l
      )
    );
  };

  const removeLine = (productId: string) => {
    setLines((prev) => prev.filter((l) => l.productId !== productId));
  };

  const totalCost = useMemo(() => {
    return lines.reduce((s, l) => s + l.pricePerUnit * l.qty, 0);
  }, [lines]);

  const isValid = useMemo(() => {
    if (!form.name || !form.userName) return false;
    if (lines.length === 0) return false;
    if (lines.some((l) => l.qty <= 0 || l.qty > l.available)) return false;
    return true;
  }, [form, lines]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValid) return;
    setSaving(true);
    try {
      const productsList: string[] = [];
      lines.forEach((l) => {
        for (let i = 0; i < l.qty; i++) productsList.push(l.productId);
      });

      const payload = {
        name: form.name,
        user_name: form.userName,
        products: productsList,
        total_cost: totalCost,
        status: "pending" as const,
      };

      const token = localStorage.getItem("token") || undefined;

      console.log("Sending order payload:", payload);
      const createdOrder = await createOrder(payload, token);

      const updatedProducts: any[] = [];
      for (const l of lines) {
        const prod = inventory.find((p) => p.id === l.productId);
        if (!prod) continue;
        const finalUnit = Math.max(0, prod.unit - l.qty);
        try {
          const updProd = await updateProduct(
            l.productId,
            { unit: finalUnit },
            token
          );
          updatedProducts.push(updProd);
        } catch (err) {
          console.warn("failed to update product stock for", l.productId, err);
        }
      }

      if (onCreated) await onCreated({ order: createdOrder, updatedProducts });
      onClose();
      setForm({
        name: "",
        userName: "",
        totalCost: "",
      });
      setLines([]);
      await loadProducts();
    } catch (err) {
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  if (!open) return null;

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      onClose={onClose}
      className="rounded-lg w-full max-w-3xl p-0 bg-transparent shadow-none "
    >
      <div className="bg-white rounded-lg shadow-xl w-full relative">
        <button
          className="absolute top-2 right-2 text-gray-400 hover:text-gray-600"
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
            Create Order
          </h2>

          <form
            onSubmit={handleSubmit}
            className="grid grid-cols-1 md:grid-cols-2 gap-6"
          >
            <div>
              <label htmlFor={orderNameId} className="block text-gray-700 mb-1">
                Order Name
              </label>
              <input
                id={orderNameId}
                type="text"
                placeholder="Enter order name"
                value={form.name}
                onChange={(e) => handleChange("name", e.target.value)}
                className="w-full border rounded px-3 py-2 text-gray-900"
                required
              />
            </div>

            <div>
              <label
                htmlFor={customerNameId}
                className="block text-gray-700 mb-1"
              >
                Customer Name
              </label>
              <input
                id={customerNameId}
                type="text"
                placeholder="Enter Customer name"
                value={form.userName}
                onChange={(e) => handleChange("userName", e.target.value)}
                className="w-full border rounded px-3 py-2 text-gray-900"
                required
              />
            </div>

            {/* product selector */}
            <div className="md:col-span-2">
              <label htmlFor={selectorId} className="block text-gray-700 mb-1">
                Add product from inventory
              </label>
              <div className="flex gap-2">
                <select
                  id={selectorId}
                  value={selectedProductId}
                  onChange={(e) => setSelectedProductId(e.target.value)}
                  className="flex-1 border rounded px-3 py-2 text-gray-900"
                >
                  {inventory.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} — {p.price_per_unit.toFixed(2)} — stock: {p.unit}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={addSelectedProduct}
                  className="px-3 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
                >
                  Add
                </button>
                <button
                  type="button"
                  onClick={loadProducts}
                  className="px-3 py-2 text-gray-500 hover:text-gray-700 rounded-md"
                >
                  Refresh
                </button>
              </div>
            </div>

            {/* list lines */}
            <div className="md:col-span-2">
              <fieldset className="border rounded p-3">
                <legend className="text-gray-700 px-2">Order Items</legend>
                <div className="bg-gray-50 rounded p-3 space-y-2 max-h-48 overflow-auto">
                  {lines.length === 0 && (
                    <div className="text-sm text-gray-500">No items added</div>
                  )}
                  {lines.map((l) => (
                    <div key={l.productId} className="flex items-center gap-2">
                      <div className="flex-1">
                        <div className="font-medium text-gray-900">
                          {l.name}
                        </div>
                        <div className="text-sm text-gray-600">
                          Price: {l.pricePerUnit.toFixed(2)} — available:{" "}
                          {l.available}
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <input
                          type="number"
                          min={1}
                          max={l.available}
                          step={1}
                          inputMode="numeric"
                          pattern="[0-9]*"
                          value={l.qty === 0 ? "" : String(l.qty)}
                          onKeyDown={preventNonNumericKeys}
                          onPaste={handlePasteDigitsOnly}
                          onChange={(e) => {
                            if (e.currentTarget.value === "") {
                              updateQty(l.productId, 0);
                              return;
                            }
                            const n = Number(e.currentTarget.value);
                            if (Number.isNaN(n)) return;
                            const clamped = Math.max(
                              1,
                              Math.min(n, l.available)
                            );
                            updateQty(l.productId, clamped);
                          }}
                          onBlur={() => {
                            if (l.qty < 1) updateQty(l.productId, 1);
                          }}
                          aria-label={`Quantity for ${l.name}`}
                          className="w-full border rounded px-3 py-2 text-gray-600"
                        />
                        <div className="w-24 text-right text-gray-900">
                          {(l.pricePerUnit * l.qty).toFixed(2)}
                        </div>
                        <button
                          type="button"
                          onClick={() => removeLine(l.productId)}
                          className="px-2 py-1 text-sm text-red-600"
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </fieldset>
            </div>

            <div>
              <label htmlFor={totalCostId} className="block text-gray-700 mb-1">
                Total Cost
              </label>
              <input
                id={totalCostId}
                type="text"
                readOnly
                value={totalCost.toFixed(2)}
                className="w-full border rounded px-3 py-2 text-gray-900 bg-gray-50"
              />
            </div>

            <div>
              <label htmlFor={statusId} className="block text-gray-700 mb-1">
                Status
              </label>
              <input
                id={statusId}
                type="text"
                value="pending"
                readOnly
                className="w-full border rounded px-3 py-2 text-gray-900 bg-gray-50"
              />
            </div>

            <div className="md:col-span-2 flex justify-end space-x-3 mt-4">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 border rounded text-gray-700 hover:bg-gray-50"
              >
                Discard
              </button>
              <button
                type="submit"
                disabled={saving || !isValid}
                className="px-4 py-2 bg-blue-600 text-white rounded"
              >
                {saving ? "Saving..." : "Apply"}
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
