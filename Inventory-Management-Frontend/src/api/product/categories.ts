import type { Category } from "@/types/category";

export async function getCategories(): Promise<Category[]> {
  const res = await fetch("/api/categories");
  if (!res.ok) throw new Error(`getCategories failed (${res.status})`);
  const list = await res.json();
  const arr: any[] = Array.isArray(list)
    ? list
    : list?.data ?? list?.categories ?? [];
  return arr
    .map((c: any) => ({
      id: String(c.id ?? c.category_id ?? c.uuid ?? ""),
      name: String(c.category_name ?? c.name ?? c.title ?? ""),
    }))
    .filter((c: Category) => c.id && c.name);
}

export async function createCategory(name: string): Promise<void> {
  const res = await fetch("/api/categories", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ category_name: name }),
  });
  if (!res.ok) {
    const t = await res.text().catch(() => "");
    throw new Error(t || `createCategory failed (${res.status})`);
  }
}

export async function deleteCategory(id: string): Promise<void> {
  const res = await fetch(`/api/categories/${id}`, { method: "DELETE" });
  if (!res.ok) {
    const t = await res.text().catch(() => "");
    throw new Error(t || `deleteCategory failed (${res.status})`);
  }
}