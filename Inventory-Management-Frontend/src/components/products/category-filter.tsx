"use client";

import { useEffect, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import FormDialog from "@/components/shared/form-dialog";

export type Category = { id: string; name: string };

type Props = {
  open: boolean;
  categories: Category[];
  selectedCategoryId: string;
  onCreateCategory: (name: string) => Promise<void> | void;
  onSelect: (categoryId: string) => void;
  onClose: () => void;
  onApply: () => void;
  onDeleteCategory: (id: string) => Promise<void> | void;
};

export default function CategoryFilterModal({
  open,
  categories,
  selectedCategoryId,
  onCreateCategory,
  onSelect,
  onClose,
  onApply,
  onDeleteCategory,
}: Readonly<Props>) {
  const [newName, setNewName] = useState("");

  useEffect(() => {
    if (open) setNewName("");
  }, [open]);

  if (!open) return null;

  const handleAdd = async () => {
    const name = newName.trim();
    if (!name) return;
    await onCreateCategory(name);
    setNewName("");
  };

  const handleDeleteCategory = async (id: string, name: string) => {
    if (!confirm(`Delete category "${name}"?`)) return;
    await onDeleteCategory(id);
  };

  return (
    <FormDialog
      open={open}
      onClose={onClose}
      title="Filter by Category"
      maxWidth="sm"
    >
      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <input
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder="New category name..."
            className="flex-1 px-3 py-2 text-sm bg-white border border-zinc-300 rounded-md text-zinc-950 placeholder:text-zinc-400 focus:outline-none focus:border-[#337bb3] focus:ring-2 focus:ring-[#337bb3]/15 transition"
          />
          <button
            type="button"
            onClick={handleAdd}
            disabled={!newName.trim()}
            className="inline-flex items-center gap-1 px-3 py-2 text-xs font-medium rounded-md bg-[#337bb3] hover:bg-[#296594] text-white disabled:opacity-50 transition cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" />
            Add
          </button>
        </div>

        <div className="border border-zinc-200 rounded-md overflow-hidden">
          <div className="px-3.5 py-2 bg-zinc-50 border-b border-zinc-200 text-xs font-medium text-zinc-500">
            Select a category
          </div>
          <div className="max-h-60 overflow-y-auto divide-y divide-zinc-100">
            <label className="flex items-center gap-2.5 px-3.5 py-2.5 cursor-pointer hover:bg-zinc-50 transition-colors">
              <input
                type="radio"
                name="category"
                className="accent-[#337bb3]"
                checked={selectedCategoryId === ""}
                onChange={() => onSelect("")}
              />
              <span className="text-sm text-zinc-900 font-medium">
                All Categories
              </span>
            </label>

            {categories.map((c) => (
              <div
                key={c.id}
                className="flex items-center justify-between px-3.5 py-2 hover:bg-zinc-50 transition-colors"
              >
                <label className="flex items-center gap-2.5 cursor-pointer select-none flex-1 min-w-0">
                  <input
                    type="radio"
                    name="category"
                    className="accent-[#337bb3]"
                    checked={selectedCategoryId === c.id}
                    onChange={() => onSelect(c.id)}
                  />
                  <span className="text-sm text-zinc-800 truncate">
                    {c.name}
                  </span>
                </label>
                <button
                  type="button"
                  title={`Delete ${c.name}`}
                  className="p-1 text-zinc-400 hover:text-red-600 hover:bg-red-50 rounded transition cursor-pointer"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleDeleteCategory(c.id, c.name);
                  }}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className="flex justify-end gap-2 pt-3 border-t border-zinc-200">
          <button
            type="button"
            className="px-3.5 py-1.5 text-xs font-medium rounded-md border border-zinc-200 text-zinc-700 hover:bg-zinc-50 transition cursor-pointer"
            onClick={onClose}
          >
            Cancel
          </button>
          <button
            type="button"
            className="px-3.5 py-1.5 text-xs font-medium rounded-md bg-[#337bb3] hover:bg-[#296594] text-white transition cursor-pointer"
            onClick={onApply}
          >
            Apply filter
          </button>
        </div>
      </div>
    </FormDialog>
  );
}
