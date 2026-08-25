"use client";

import React, { useEffect, useState } from "react";
import { createProduct } from "@/api/product/products";
import { getSuppliers } from "@/api/product/suppliers";
import { getCategories } from "@/api/product/categories";
import FormDialog from "@/components/shared/form-dialog";
import FormInput from "@/components/shared/form-input";
import FormSelect from "@/components/shared/form-select";
import FormActions from "@/components/shared/form-actions";
import {
  preventNonNumericKeys,
  handlePasteDigitsOnly,
} from "@/utils/form-helpers";

type FormState = {
  name: string;
  price_per_unit: string;
  description: string;
  unit: string;
  supplier_id: string;
  category_id: string;
};

export type CreateProductPayload = {
  id?: string;
  name: string;
  price_per_unit: number;
  description: string;
  unit: number;
  supplier_id: string;
  category_id: string;
};

type Props = Readonly<{
  open: boolean;
  onClose: () => void;
  onCreated?: () => void | Promise<void>;
}>;

export default function AddProductForm({ open, onClose, onCreated }: Props) {
  const [form, setForm] = useState<FormState>({
    name: "",
    price_per_unit: "",
    description: "",
    unit: "",
    supplier_id: "",
    category_id: "",
  });
  const [suppliers, setSuppliers] = useState<{ id: string; name: string }[]>(
    []
  );
  const [categories, setCategories] = useState<{ id: string; name: string }[]>(
    []
  );
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    (async () => {
      try {
        const [sups, cats] = await Promise.all([
          getSuppliers(),
          getCategories(),
        ]);
        setSuppliers(sups.map((s) => ({ id: s.id, name: s.name })));
        setCategories(cats.map((c) => ({ id: c.id, name: c.name })));
      } catch {
        setSuppliers([]);
        setCategories([]);
      }
    })();
  }, [open]);


  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const unitNum = form.unit === "" ? NaN : Number(form.unit);
      const priceNum =
        form.price_per_unit === "" ? NaN : Number(form.price_per_unit);

      if (
        !form.name ||
        !form.description ||
        !form.supplier_id ||
        !form.category_id ||
        isNaN(unitNum) ||
        unitNum < 0 ||
        isNaN(priceNum) ||
        priceNum < 0
      ) {
        setError("Please fill all fields correctly.");
        setSaving(false);
        return;
      }

      const clientId =
        typeof crypto !== "undefined" && `randomUUID` in crypto
          ? crypto.randomUUID()
          : undefined;

      const payload: CreateProductPayload = {
        id: clientId,
        name: form.name,
        description: form.description,
        unit: unitNum,
        price_per_unit: priceNum,
        supplier_id: form.supplier_id,
        category_id: form.category_id,
      };

      const token = localStorage.getItem("token") || undefined;
      await createProduct(payload, token);

      if (onCreated) await onCreated();
      onClose();
      setForm({
        name: "",
        price_per_unit: "",
        description: "",
        unit: "",
        supplier_id: "",
        category_id: "",
      });
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "Failed to create product";
      setError(message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <FormDialog open={open} onClose={onClose} title="Add New Product">
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && <p className="text-red-600 text-sm">{error}</p>}

        <FormInput
          label="Name"
          value={form.name}
          onChange={(value: string) => setForm({ ...form, name: value })}
          placeholder="Product name"
        />

        <FormInput
          label="Description"
          value={form.description}
          onChange={(value: string) => setForm({ ...form, description: value })}
          placeholder="Description"
        />

        <div className="grid grid-cols-2 gap-4">
          <FormInput
            label="Quantity (unit)"
            type="number"
            value={form.unit}
            onChange={(value: string) => setForm({ ...form, unit: value })}
            placeholder="e.g. 10"
            min={0}
            step={1}
            inputMode="numeric"
            pattern="[0-9]*"
            onKeyDown={preventNonNumericKeys}
            onPaste={handlePasteDigitsOnly}
          />

          <FormInput
            label="Price per Unit"
            type="number"
            value={form.price_per_unit}
            onChange={(value: string) =>
              setForm({ ...form, price_per_unit: value })
            }
            placeholder="e.g. 100"
            min={0}
            step={1}
            inputMode="numeric"
            pattern="[0-9]*"
            onKeyDown={preventNonNumericKeys}
            onPaste={handlePasteDigitsOnly}
          />
        </div>

        <FormSelect
          label="Category"
          value={form.category_id}
          onChange={(value: string) => setForm({ ...form, category_id: value })}
          options={categories}
          placeholder="Select category"
        />

        <FormSelect
          label="Supplier"
          value={form.supplier_id}
          onChange={(value: string) => setForm({ ...form, supplier_id: value })}
          options={suppliers}
          placeholder="Select supplier"
        />

        <FormActions onCancel={onClose} saving={saving} submitLabel="Create" />
      </form>
    </FormDialog>
  );
}
