"use client";

import React, { useEffect, useMemo, useState, useId } from "react";
import { Plus, RefreshCw, Trash2 } from "lucide-react";
import FormDialog from "@/components/shared/form-dialog";
import FormActions from "@/components/shared/form-actions";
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

const formatCurrency = (amount: number) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(amount);

export default function AddOrderForm({ open, onClose, onCreated }: Props) {
  const uid = useId();
  const orderNameId = `${uid}-order-name`;
  const customerNameId = `${uid}-customer-name`;
  const selectorId = `${uid}-product-selector`;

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
      setForm({ name: "", userName: "", totalCost: "" });
      setLines([]);
      await loadProducts();
    } catch (err) {
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  return (
    <FormDialog
      open={open}
      onClose={onClose}
      title="Create Order"
      maxWidth="lg"
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Order & Customer */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label
              htmlFor={orderNameId}
              className="block text-xs font-medium text-zinc-700 mb-1.5"
            >
              Order name
            </label>
            <input
              id={orderNameId}
              type="text"
              placeholder="e.g. Q4 Restock #104"
              value={form.name}
              onChange={(e) => handleChange("name", e.target.value)}
              className="w-full px-3 py-2 text-sm bg-white border border-zinc-300 rounded-md text-zinc-950 placeholder:text-zinc-400 focus:outline-none focus:border-[#337bb3] focus:ring-2 focus:ring-[#337bb3]/15 transition"
              required
            />
          </div>

          <div>
            <label
              htmlFor={customerNameId}
              className="block text-xs font-medium text-zinc-700 mb-1.5"
            >
              Customer name
            </label>
            <input
              id={customerNameId}
              type="text"
              placeholder="e.g. Acme Retail"
              value={form.userName}
              onChange={(e) => handleChange("userName", e.target.value)}
              className="w-full px-3 py-2 text-sm bg-white border border-zinc-300 rounded-md text-zinc-950 placeholder:text-zinc-400 focus:outline-none focus:border-[#337bb3] focus:ring-2 focus:ring-[#337bb3]/15 transition"
              required
            />
          </div>
        </div>

        {/* Product Selector */}
        <div>
          <label
            htmlFor={selectorId}
            className="block text-xs font-medium text-zinc-700 mb-1.5"
          >
            Add product from inventory
          </label>
          <div className="flex items-center gap-2">
            <select
              id={selectorId}
              value={selectedProductId}
              onChange={(e) => setSelectedProductId(e.target.value)}
              className="flex-1 min-w-0 px-3 py-2 text-sm bg-white border border-zinc-300 rounded-md text-zinc-950 focus:outline-none focus:border-[#337bb3] focus:ring-2 focus:ring-[#337bb3]/15 transition"
            >
              {inventory.length === 0 ? (
                <option value="">No products available</option>
              ) : (
                inventory.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} — {formatCurrency(p.price_per_unit)} ({p.unit} in
                    stock)
                  </option>
                ))
              )}
            </select>
            <button
              type="button"
              onClick={addSelectedProduct}
              disabled={!selectedProductId}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium bg-[#337bb3] hover:bg-[#296594] disabled:opacity-50 text-white rounded-md transition cursor-pointer flex-shrink-0"
            >
              <Plus className="h-3.5 w-3.5" />
              Add item
            </button>
            <button
              type="button"
              onClick={loadProducts}
              title="Refresh products"
              className="p-2 text-zinc-500 hover:text-zinc-900 border border-zinc-200 hover:bg-zinc-50 rounded-md transition cursor-pointer flex-shrink-0"
            >
              <RefreshCw className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Order Items Table */}
        <div className="border border-zinc-200 rounded-md overflow-hidden">
          <div className="px-3.5 py-2 bg-zinc-50 border-b border-zinc-200 flex items-center justify-between">
            <span className="text-xs font-medium text-zinc-600">
              Order items ({lines.length})
            </span>
            <span className="text-[11px] text-zinc-400">
              Stock is deducted upon creation
            </span>
          </div>

          <div className="max-h-52 overflow-y-auto divide-y divide-zinc-100 bg-white">
            {lines.length === 0 ? (
              <div className="py-8 px-4 text-center text-xs text-zinc-400">
                No items added yet. Select a product above and click Add item.
              </div>
            ) : (
              lines.map((l) => (
                <div
                  key={l.productId}
                  className="px-3.5 py-2.5 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium text-zinc-900 truncate">
                      {l.name}
                    </p>
                    <p className="text-xs text-zinc-500 font-mono-num">
                      {formatCurrency(l.pricePerUnit)} each · {l.available}{" "}
                      available
                    </p>
                  </div>

                  <div className="flex items-center gap-3 flex-shrink-0">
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
                      className="w-16 px-2 py-1 text-sm text-center font-mono-num border border-zinc-300 rounded-md text-zinc-900 focus:outline-none focus:border-[#337bb3]"
                    />
                    <div className="w-24 text-right text-sm font-medium text-zinc-900 font-mono-num">
                      {formatCurrency(l.pricePerUnit * l.qty)}
                    </div>
                    <button
                      type="button"
                      onClick={() => removeLine(l.productId)}
                      title="Remove item"
                      className="p-1 text-zinc-400 hover:text-red-600 hover:bg-red-50 rounded transition cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Summary Strip */}
        <div className="flex items-center justify-between px-4 py-3 rounded-md bg-zinc-50 border border-zinc-200">
          <div className="flex items-center gap-2 text-xs text-zinc-600">
            <span>Initial status:</span>
            <span className="px-2 py-0.5 rounded bg-zinc-200/70 text-zinc-800 font-medium">
              Pending
            </span>
          </div>
          <div className="text-right">
            <span className="text-xs text-zinc-500 mr-2">Total</span>
            <span className="text-base font-semibold text-zinc-950 font-mono-num">
              {formatCurrency(totalCost)}
            </span>
          </div>
        </div>

        <FormActions
          onCancel={onClose}
          saving={saving || !isValid}
          submitLabel={saving ? "Creating..." : "Create order"}
          cancelLabel="Cancel"
        />
      </form>
    </FormDialog>
  );
}
