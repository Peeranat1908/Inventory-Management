import type { Product } from "@/types/product";
import { createApiUrl } from "@/api/createApiUrl";

export async function getProducts(): Promise<Product[]> {
  const res = await fetch(createApiUrl('/products'), {
    headers: { "Content-Type": "application/json" },
  });
  if (!res.ok) throw new Error(`getProducts failed (${res.status})`);
  return res.json();
}

export async function deleteProduct(id: string, token?: string): Promise<void> {
  const res = await fetch(`/api/products/${id}`, {
    method: "DELETE",
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  });
  if (!res.ok) {
    const t = await res.text().catch(() => "");
    throw new Error(t || `deleteProduct failed (${res.status})`);
  }
}
export type UpdateProductPayload = {
  name?: string;
  description?: string;
  price_per_unit?: number;
  unit?: number;
  supplier_id?: string;
  category_id?: string; 
};

export async function updateProduct(
  id: string,
  payload: UpdateProductPayload,
  token?: string
): Promise<Product> {
  const res = await fetch(`/api/products/${id}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const t = await res.text().catch(() => "");
    throw new Error(t || `updateProduct failed (${res.status})`);
  }
  return res.json();
}

export type CreateProductPayload = {
  id?: string;
  name: string;
  description: string;
  price_per_unit: number;
  unit: number;
  supplier_id: string;
  category_id: string;
};

export async function createProduct(
  payload: CreateProductPayload,
  token?: string
): Promise<Product> {
  const res = await fetch("/api/products", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const t = await res.text().catch(() => "");
    throw new Error(t || `createProduct failed (${res.status})`);
  }
  return res.json();
}
