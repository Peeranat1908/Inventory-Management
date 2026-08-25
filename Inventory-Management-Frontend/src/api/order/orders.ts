import type { Order, CreateOrderPayload, UpdateOrderPayload } from '@/types/order'
import { createApiUrl } from "@/api/createApiUrl";
const base = createApiUrl('/orders');

async function handleError(res: Response, op = "request") {
  const txt = await res.text().catch(() => "")
  throw new Error(txt || `${op} failed (${res.status})`)
}

export async function getOrders(token?: string): Promise<Order[]> {
  const res = await fetch(base, {
    headers: { "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}) },
  })
  if (!res.ok) await handleError(res, "getOrders")
  return res.json()
}

export async function getOrder(id: string, token?: string): Promise<Order> {
  const res = await fetch(`${base}/${encodeURIComponent(id)}`, {
    headers: { "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}) },
  })
  if (!res.ok) await handleError(res, "getOrder")
  return res.json()
}

export async function createOrder(payload: CreateOrderPayload, token?: string) {
  const url = createApiUrl("/orders"); 
  const res = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Create order failed: ${res.status} ${text}`);
  }
  return res.json();
}

export async function updateOrder(id: string, payload: UpdateOrderPayload, token?: string): Promise<Order> {
  const res = await fetch(`${base}/${encodeURIComponent(id)}`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify(payload),
  })
  if (!res.ok) await handleError(res, "updateOrder")
  return res.json()
}

export async function deleteOrder(id: string, token?: string): Promise<void> {
  const res = await fetch(`${base}/${encodeURIComponent(id)}`, {
    method: "DELETE",
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  })
  if (!res.ok) await handleError(res, "deleteOrder")
}