"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Eye,
  Plus,
  Edit,
  Trash2,
  Search,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import AppShell from "@/components/app-shell";
import AddSupplierForm from "@/components/suppliers/add-supplier-form";
import EditSupplierForm from "@/components/suppliers/edit-supplier-form";
import { deleteSupplier, getSuppliers } from "@/api/product/suppliers";
import { Supplier } from "@/types/supplier";
import SupplierDetail from "@/components/suppliers/supplier-detail";

export default function SupplierPage() {
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedSupplier, setSelectedSupplier] = useState<Supplier | null>(
    null
  );
  const [detailsOpen, setDetailsOpen] = useState(false);

  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const pageSize = 10;

  useEffect(() => {
    loadSuppliers();
  }, []);

  async function loadSuppliers() {
    setLoading(true);
    setError(null);
    try {
      const data = await getSuppliers();
      setSuppliers(data);
      setPage(1);
    } catch (e: any) {
      setError(e.message || "Failed to load suppliers");
    } finally {
      setLoading(false);
    }
  }

  const handleViewClick = (s: Supplier) => {
    setSelectedSupplier(s);
    setDetailsOpen(true);
  };

  const handleEditClick = (s: Supplier) => {
    setSelectedSupplier(s);
    setShowEditModal(true);
  };

  const handleDeleteClick = async (id: string) => {
    if (!confirm("Delete this supplier? This action cannot be undone.")) return;
    const token = localStorage.getItem("token") || "";
    try {
      await deleteSupplier(id, token);
      await loadSuppliers();
    } catch (e: any) {
      alert(e.message || "Failed to delete supplier");
    }
  };

  const filteredSuppliers = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return suppliers;
    return suppliers.filter(
      (s) =>
        (s.name || "").toLowerCase().includes(q) ||
        (s.phone || "").toLowerCase().includes(q) ||
        (s.email || "").toLowerCase().includes(q) ||
        (s.address || "").toLowerCase().includes(q)
    );
  }, [suppliers, search]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredSuppliers.length / pageSize)
  );
  const currentPage = Math.min(Math.max(page, 1), totalPages);
  const pagedSuppliers = filteredSuppliers.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  return (
    <AppShell
      title="Suppliers"
      subtitle="Vendor directory"
      currentPage="/supplier"
      ariaBusy={loading}
    >
      <div className="space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-white rounded-lg border border-zinc-200 p-5">
            <p className="text-xs font-medium text-zinc-500">
              Active suppliers
            </p>
            <p className="text-2xl font-semibold text-zinc-950 mt-1.5 font-mono-num">
              {suppliers.length.toLocaleString()}
            </p>
          </div>
        </div>

        <div className="bg-white rounded-lg border border-zinc-200 overflow-hidden">
          <div className="p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <h2 className="text-sm font-semibold text-zinc-950">
              Supplier list{" "}
              <span className="text-zinc-400 font-normal font-mono-num ml-1">
                ({filteredSuppliers.length})
              </span>
            </h2>

            <div className="flex flex-wrap items-center gap-2">
              <div className="relative flex-1 sm:flex-initial sm:w-56">
                <Search className="h-3.5 w-3.5 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Search suppliers..."
                  className="w-full pl-8 pr-3 py-1.5 text-xs bg-white border border-zinc-200 rounded-md text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-[#337bb3] focus:ring-2 focus:ring-[#337bb3]/15 transition"
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value);
                    setPage(1);
                  }}
                />
              </div>

              <button
                className="inline-flex items-center gap-1.5 bg-[#337bb3] hover:bg-[#296594] text-white text-xs font-medium px-3.5 py-1.5 rounded-md transition cursor-pointer"
                onClick={() => setShowAddModal(true)}
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Add supplier</span>
              </button>
            </div>
          </div>

          {loading && (
            <div className="p-6 text-center text-xs text-zinc-500">
              Loading suppliers...
            </div>
          )}

          {error && !loading && (
            <div className="m-4 rounded-md bg-red-50 border border-red-200 p-3 text-xs text-red-700">
              {error}
            </div>
          )}

          {!loading &&
            !error &&
            (pagedSuppliers.length === 0 ? (
              <div className="py-14 px-6 text-center">
                <p className="text-sm font-medium text-zinc-900">
                  No suppliers found
                </p>
                <p className="text-xs text-zinc-500 mt-1">
                  Start by adding your first vendor.
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="min-w-full text-sm">
                  <thead>
                    <tr className="bg-zinc-50 border-y border-zinc-200 text-zinc-500 text-left text-[11px] font-medium uppercase tracking-wider">
                      <th className="py-2.5 px-5">Name</th>
                      <th className="py-2.5 px-4">Phone</th>
                      <th className="py-2.5 px-4">Email</th>
                      <th className="py-2.5 px-4">Address</th>
                      <th className="py-2.5 px-5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-100">
                    {pagedSuppliers.map((s) => (
                      <tr
                        key={s.id}
                        className="hover:bg-zinc-50/80 transition-colors"
                      >
                        <td className="py-3 px-5 font-medium text-zinc-950">
                          {s.name}
                        </td>
                        <td className="py-3 px-4 text-zinc-600 font-mono-num text-xs">
                          {s.phone || "—"}
                        </td>
                        <td className="py-3 px-4 text-[#337bb3] text-sm">
                          {s.email || "—"}
                        </td>
                        <td className="py-3 px-4 text-zinc-600 max-w-xs truncate text-sm">
                          {s.address || "—"}
                        </td>
                        <td className="py-3 px-5">
                          <div className="flex items-center justify-end gap-1">
                            <button
                              onClick={() => handleViewClick(s)}
                              className="p-1.5 text-zinc-500 hover:text-zinc-900 hover:bg-zinc-100 rounded transition-colors cursor-pointer"
                              title="View"
                            >
                              <Eye className="h-4 w-4" />
                            </button>
                            <button
                              onClick={() => handleEditClick(s)}
                              className="p-1.5 text-[#337bb3] hover:bg-[#eef5fa] rounded transition-colors cursor-pointer"
                              title="Edit"
                            >
                              <Edit className="h-4 w-4" />
                            </button>
                            <button
                              onClick={() => handleDeleteClick(s.id)}
                              className="p-1.5 text-zinc-500 hover:text-red-600 hover:bg-red-50 rounded transition-colors cursor-pointer"
                              title="Delete"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ))}

          {totalPages > 1 && (
            <div className="flex items-center justify-between px-5 py-3 border-t border-zinc-200 bg-zinc-50/50">
              <span className="text-xs text-zinc-500 font-mono-num">
                Page {currentPage} of {totalPages}
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium border border-zinc-200 rounded-md bg-white text-zinc-700 hover:bg-zinc-50 disabled:opacity-40 transition cursor-pointer"
                  disabled={currentPage === 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                  Prev
                </button>
                <button
                  className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium border border-zinc-200 rounded-md bg-white text-zinc-700 hover:bg-zinc-50 disabled:opacity-40 transition cursor-pointer"
                  disabled={currentPage === totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                >
                  Next
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      <AddSupplierForm
        open={showAddModal}
        onClose={() => setShowAddModal(false)}
        onCreated={() => {
          setShowAddModal(false);
          loadSuppliers();
        }}
      />
      <EditSupplierForm
        open={showEditModal}
        supplier={selectedSupplier}
        onClose={() => {
          setShowEditModal(false);
          setSelectedSupplier(null);
        }}
        onUpdated={async () => {
          setShowEditModal(false);
          setSelectedSupplier(null);
          await loadSuppliers();
        }}
      />
      <SupplierDetail
        open={detailsOpen}
        supplier={selectedSupplier}
        onClose={() => {
          setDetailsOpen(false);
          setSelectedSupplier(null);
        }}
      />
    </AppShell>
  );
}
