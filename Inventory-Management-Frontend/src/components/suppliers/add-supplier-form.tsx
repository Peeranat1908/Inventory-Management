"use client";

import React, { useState } from "react";
import FormDialog from "@/components/shared/form-dialog";
import FormInput from "@/components/shared/form-input";
import FormActions from "@/components/shared/form-actions";
import { createApiUrl } from "@/api/createApiUrl";

function isErrorResponse(v: unknown): v is { error?: string } {
  return typeof v === "object" && v !== null && "error" in v;
}

type FormData = {
  name: string;
  address: string;
  phone: string;
  email: string;
};

type Props = Readonly<{
  open: boolean;
  onClose: () => void;
  onCreated?: (created?: any) => void | Promise<void>;
}>;

export default function AddSupplierForm({ open, onClose, onCreated }: Props) {
  const [form, setForm] = useState<FormData>({
    name: "",
    address: "",
    phone: "",
    email: "",
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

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
      const token =
        typeof window !== "undefined" ? localStorage.getItem("token") : null;
      const res = await fetch(createApiUrl("/suppliers"), {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          name: form.name,
          address: form.address,
          phone: form.phone,
          email: form.email,
        }),
      });
      if (!res.ok) {
        const msg: unknown = await res.json().catch(() => ({}));
        const errText = isErrorResponse(msg) ? msg.error : undefined;
        throw new Error(errText || `HTTP ${res.status}`);
      }
      const created = await res.json(); // should include created.id (UUID)
      if (onCreated) await onCreated(created);
      onClose();
      setForm({ name: "", address: "", phone: "", email: "" });
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "Failed to create supplier";
      setError(message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <FormDialog
      open={open}
      onClose={onClose}
      title="Add Supplier"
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

        <FormActions onCancel={onClose} saving={saving} submitLabel="Create" />
      </form>
    </FormDialog>
  );
}
