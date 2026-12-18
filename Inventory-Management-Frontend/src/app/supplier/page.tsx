"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Eye,
  Plus,
  Edit,
  Trash2,
  Truck,
  Search,
  ChevronLeft,
  ChevronRight,
  Mail,
  Phone,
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
      subtitle="Manage vendor directory and contact information"
      icon={<Truck className="h-5 w-5" />}
      currentPage="/supplier"
      ariaBusy={loading}
    >
      <div className="space-y-6">
        {/* Stat Banner */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs p-5 flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Active Suppliers
              </p>
              <p className="text-3xl font-bold text-slate-900 mt-1.5 font-mono-num">
                {suppliers.length.toLocaleString()}
              </p>
            </div>
            <div className="h-11 w-11 rounded-xl bg-indigo-50 border border-indigo-100 text-indigo-600 flex items-center justify-center">
              <Truck className="h-5 w-5" />
            </div>
          </div>
        </div>

        {/* Suppliers Card */}
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden">
          <div className="p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                Supplier Directory
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                {filteredSuppliers.length} vendors listed
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <div className="relative flex-1 sm:flex-initial sm:w-64">
                <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Search suppliers..."
                  className="w-full pl-9 pr-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl text-slate-800 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition"
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value);
                    setPage(1);
                  }}
                />
              </div>

              <button
                className="inline-flex items-center gap-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold px-4 py-2 rounded-xl shadow-xs shadow-indigo-600/20 transition cursor-pointer"
                onClick={() => setShowAddModal(true)}
              >
                <Plus className="h-4 w-4" />
                <span>Add Supplier</span>
              </button>
            </div>
          </div>

          {loading && (
            <div className="p-6 text-center text-sm text-slate-500">
              Loading suppliers...
            </div>
          )}

          {error && !loading && (
            <div className="m-5 rounded-xl bg-rose-50 border border-rose-200 p-4 text-sm text-rose-700">
              {error}
            </div>
          )}

          {!loading &&
            !error &&
            (pagedSuppliers.length === 0 ? (
              <div className="py-16 px-6 text-center">
                <div className="h-12 w-12 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto mb-3">
                  <Truck className="h-6 w-6" />
                </div>
                <h3 className="text-sm font-semibold text-slate-900">
                  No suppliers found
                </h3>
                <p className="text-xs text-slate-500 mt-1">
                  Start by adding your first vendor.
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="min-w-full text-sm">
                  <thead>
                    <tr className="bg-slate-50/80 border-y border-slate-100 text-slate-500 text-left text-xs font-semibold uppercase tracking-wider">
                      <th className="py-3.5 px-6">Supplier Name</th>
                      <th className="py-3.5 px-4">Phone</th>
                      <th className="py-3.5 px-4">Email</th>
                      <th className="py-3.5 px-4">Address</th>
                      <th className="py-3.5 px-6 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {pagedSuppliers.map((s) => (
                      <tr
                        key={s.id}
                        className="hover:bg-slate-50/80 transition-colors"
                      >
                        <td className="py-3.5 px-6 font-semibold text-slate-900">
                          {s.name}
                        </td>
                        <td className="py-3.5 px-4 text-slate-600 font-mono-num text-xs">
                          {s.phone ? (
                            <span className="inline-flex items-center gap-1.5">
                              <Phone className="h-3.5 w-3.5 text-slate-400" />
                              {s.phone}
                            </span>
                          ) : (
                            "—"
                          )}
                        </td>
                        <td className="py-3.5 px-4 text-slate-600">
                          {s.email ? (
                            <span className="inline-flex items-center gap-1.5 text-indigo-600">
                              <Mail className="h-3.5 w-3.5 text-indigo-400" />
                              {s.email}
                            </span>
                          ) : (
                            "—"
                          )}
                        </td>
                        <td className="py-3.5 px-4 text-slate-600 max-w-xs truncate">
                          {s.address || "—"}
                        </td>
                        <td className="py-3.5 px-6">
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              onClick={() => handleViewClick(s)}
                              className="p-1.5 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
                              title="View"
                            >
                              <Eye className="h-4 w-4" />
                            </button>
                            <button
                              onClick={() => handleEditClick(s)}
                              className="p-1.5 text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors cursor-pointer"
                              title="Edit"
                            >
                              <Edit className="h-4 w-4" />
                            </button>
                            <button
                              onClick={() => handleDeleteClick(s.id)}
                              className="p-1.5 text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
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
            <div className="flex items-center justify-between px-6 py-4 border-t border-slate-100 bg-slate-50/40">
              <span className="text-xs text-slate-500 font-mono-num">
                Page {currentPage} of {totalPages}
              </span>
              <div className="flex items-center gap-2">
                <button
                  className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium border border-slate-200 rounded-lg bg-white text-slate-700 hover:bg-slate-50 disabled:opacity-40 transition cursor-pointer"
                  disabled={currentPage === 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                  Previous
                </button>
                <button
                  className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium border border-slate-200 rounded-lg bg-white text-slate-700 hover:bg-slate-50 disabled:opacity-40 transition cursor-pointer"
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
