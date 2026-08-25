"use client";

import React, { useEffect, useState } from "react";
import { updateSupplier } from "@/api/product/suppliers";
import FormDialog from "@/components/shared/form-dialog";
import FormInput from "@/components/shared/form-input";
import FormActions from "@/components/shared/form-actions";

type FormData = {
  name: string;
  address: string;
  phone: string;
  email: string;
};

type Props = Readonly<{
  open: boolean;
  supplier: {
    id: string;
    name?: string;
    address?: string;
    phone?: string;
    email?: string;
  } | null;
  onClose: () => void;
  onUpdated?: (updated?: any) => void | Promise<void>;
}>;

export default function EditSupplierForm({
  open,
  supplier,
  onClose,
  onUpdated,
}: Props) {
  const [form, setForm] = useState<FormData>({
    name: "",
    address: "",
    phone: "",
    email: "",
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    if (supplier) {
      setForm({
        name: supplier.name || "",
        address: supplier.address || "",
        phone: supplier.phone || "",
        email: supplier.email || "",
      });
    }
  }, [open, supplier]);

  if (!open || !supplier) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      if (!form.name) {
        setError("Name is required.");
        setSaving(false);
        return;
      }
      const token = localStorage.getItem("token") || undefined;
      const updated = await updateSupplier(
        supplier.id,
        {
          name: form.name,
          email: form.email,
          phone: form.phone,
          address: form.address,
        },
        token
      );
      if (onUpdated) await onUpdated(updated);
      onClose();
    } catch (err: any) {
      setError(err.message || "Failed to update supplier");
    } finally {
      setSaving(false);
    }
  };

  return (
    <FormDialog
      open={open}
      onClose={onClose}
      title="Edit Supplier"
      maxWidth="sm"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && <div className="text-red-600 text-sm">{error}</div>}

        <FormInput
          label="Name"
          value={form.name}
          onChange={(value: string) => setForm({ ...form, name: value })}
          placeholder="Supplier name"
          required
        />

        <FormInput
          label="Address"
          value={form.address}
          onChange={(value: string) => setForm({ ...form, address: value })}
          placeholder="Address"
        />

        <FormInput
          label="Phone"
          value={form.phone}
          onChange={(value: string) => setForm({ ...form, phone: value })}
          placeholder="Phone"
        />

        <FormInput
          label="Email"
          type="email"
          value={form.email}
          onChange={(value: string) => setForm({ ...form, email: value })}
          placeholder="email@example.com"
        />

        <FormActions onCancel={onClose} saving={saving} submitLabel="Update" />
      </form>
    </FormDialog>
  );
}
