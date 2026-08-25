"use client";

import { useEffect, useState } from "react";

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
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
      <div className="bg-white rounded-lg shadow-lg w-full max-w-lg">
        <div className="px-6 py-4 border-b flex items-center justify-between">
          <h3 className="text-lg font-semibold text-black">
            Filter by Category
          </h3>
          <button onClick={onClose} className="text-gray-600 hover:text-black">
            ✕
          </button>
        </div>

        <div className="p-6 space-y-4">
          <div className="flex items-center gap-2">
            <input
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="New category name"
              className="flex-1 border rounded px-3 py-2 text-gray-700 border-gray-300"
            />
            <button
              onClick={handleAdd}
              className="px-3 py-2 rounded bg-blue-600 text-white disabled:opacity-50"
              disabled={!newName.trim()}
            >
              Add
            </button>
          </div>

          <div className="border rounded">
            <div className="px-3 py-2 border-b text-sm text-gray-600 border-b-gray-300">
              Select one category
            </div>
            <div className="max-h-64 overflow-auto">
              <label className="flex items-center gap-2 px-3 py-3 cursor-pointer hover:bg-gray-50">
                <input
                  type="radio"
                  name="category"
                  checked={selectedCategoryId === ""}
                  onChange={() => onSelect("")}
                />
                <span className="text-black">All Categories</span>
              </label>

              {categories.map((c) => (
                <div
                  key={c.id}
                  className="flex items-center justify-between px-3 py-2 hover:bg-gray-50"
                >
                  <label className="flex items-center gap-2 cursor-pointer select-none">
                    <input
                      type="radio"
                      name="category"
                      checked={selectedCategoryId === c.id}
                      onChange={() => onSelect(c.id)}
                    />
                    <span className=" text-black">{c.name}</span>
                  </label>
                  <button
                    className="text-black border-gray-300 text-sm px-2 py-1 rounded border bg-white hover:bg-red-500 hover:text-white"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDeleteCategory(c.id, c.name);
                    }}
                  >
                    Delete
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="flex justify-end gap-2">
            <button
              className="px-4 py-2 rounded border text-black"
              onClick={onClose}
            >
              Close
            </button>
            <button
              className="px-4 py-2 rounded bg-blue-600 text-white"
              onClick={onApply}
            >
              Apply
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
