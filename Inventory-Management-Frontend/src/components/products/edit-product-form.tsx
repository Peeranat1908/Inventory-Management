"use client";

import React, { useEffect, useState } from "react";
import { Product } from "@/types/product";
import { getCategories } from "@/api/product/categories";
import { getSuppliers } from "@/api/product/suppliers";
import { updateProduct } from "@/api/product/products";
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

type Option = { id: string; name: string };

type EditProductFormProps = Readonly<{
  open: boolean;
  product: Product | null;
  onClose: () => void;
  onUpdated: () => Promise<void> | void;
}>;

export default function EditProductForm({
  open,
  product,
  onClose,
  onUpdated,
}: EditProductFormProps) {
  const [form, setForm] = useState<FormState>({
    name: "",
    price_per_unit: "",
    description: "",
    unit: "",
    supplier_id: "",
    category_id: "",
  });

  const [categories, setCategories] = useState<Option[]>([]);
  const [suppliers, setSuppliers] = useState<Option[]>([]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;

    if (product) {
      setForm({
        name: product.name ?? "",
        description: product.description ?? "",
        unit: String(product.unit ?? ""),
        price_per_unit: String(product.price_per_unit ?? ""),
        supplier_id: product.supplier_id ?? "",
        category_id: product.category_id ?? "",
      });
    }

    (async () => {
      try {
        const [cats, sups] = await Promise.all([
          getCategories(),
          getSuppliers(),
        ]);
        setCategories(cats.map((c) => ({ id: c.id, name: c.name })));
        setSuppliers(sups.map((s) => ({ id: s.id, name: s.name })));
      } catch {
        setCategories([]);
        setSuppliers([]);
      }
    })();
  }, [open, product]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!product) return; 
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

      const supplierVal: any = /^\d+$/.test(form.supplier_id)
        ? Number(form.supplier_id)
        : form.supplier_id;
      const categoryVal: any = /^\d+$/.test(form.category_id)
        ? Number(form.category_id)
        : form.category_id;

      const token = localStorage.getItem("token") || undefined;
      await updateProduct(
        product.id,
        {
          name: form.name,
          description: form.description,
          unit: unitNum,
          price_per_unit: priceNum,
          supplier_id: supplierVal,
          category_id: categoryVal,
        },
        token
      );

      if (onUpdated) await onUpdated();
      onClose();
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "Failed to update product";
      setError(message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <FormDialog open={open} onClose={onClose} title="Edit Product">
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
          label="Supplier"
          value={form.supplier_id}
          onChange={(value: string) => setForm({ ...form, supplier_id: value })}
          options={suppliers}
          placeholder="Select supplier"
        />

        <FormSelect
          label="Category"
          value={form.category_id}
          onChange={(value: string) => setForm({ ...form, category_id: value })}
          options={categories}
          placeholder="Select category"
        />

        <FormActions onCancel={onClose} saving={saving} submitLabel="Save" />
      </form>
    </FormDialog>
  );
}
