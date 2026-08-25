import type { Supplier } from "@/types/supplier";
import { createApiUrl } from "@/api/createApiUrl";

export async function getSuppliers(token?: string): Promise<Supplier[]> {
  const res = await fetch(createApiUrl("/suppliers"), {
    headers: {
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`getSuppliers failed (${res.status})`);
  const list = await res.json();
  const arr: any[] = Array.isArray(list)
    ? list
    : list?.data ?? list?.suppliers ?? [];
  return arr
    .map((s: any) => ({
      id: String(s.id ?? s.ID ?? s.supplier_id ?? s.SupplierID ?? s.uuid ?? ""),
      name: String(
        s.name ??
          s.Name ??
          s.supplier_name ??
          s.SupplierName ??
          s.title ??
          s.Title ??
          s.code ??
          s.id ??
          "(unnamed)"
      ),
      phone: String(s.phone || s.Phone || ""),
      email: String(s.email || s.Email || ""),
      address: String(s.address || s.Address || ""),
      created_at: String(s.created_at || s.CreatedAt || ""),
      updated_at: String(s.updated_at || s.UpdatedAt || ""),
    }))
    .filter((s: Supplier) => s.id && s.name);
}

export async function updateSupplier(
  id: string,
  payload: { name: string; email?: string; phone?: string; address?: string },
  token?: string
) {
  const res = await fetch(createApiUrl(`/suppliers/${id}`), {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const msg: unknown = await res.json().catch(() => ({}));
    let message = `updateSupplier failed (${res.status})`;
    if (msg && typeof msg === "object") {
      const m = msg as Record<string, unknown>;
      if (typeof m.error === "string" && m.error) message = m.error;
      else if (typeof m.message === "string" && m.message) message = m.message;
    }
    throw new Error(message);
  }
  return res.json();
}

export async function deleteSupplier(id: string, token?: string) {
  const res = await fetch(createApiUrl(`/suppliers/${id}`), {
    method: "DELETE",
    headers: {
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  });
  if (!res.ok && res.status !== 204) {
    const msg: unknown = await res.json().catch(() => ({}));
    let message = `deleteSupplier failed (${res.status})`;
    if (msg && typeof msg === "object") {
      const m = msg as Record<string, unknown>;
      if (typeof m.error === "string" && m.error) message = m.error;
      else if (typeof m.message === "string" && m.message) message = m.message;
    }
    throw new Error(message);
  }
}
