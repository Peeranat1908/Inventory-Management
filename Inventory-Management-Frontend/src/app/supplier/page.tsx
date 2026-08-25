"use client";

import { useEffect, useMemo, useState } from "react";
import { Eye, Plus, Menu, X, Edit, Trash2, Truck } from "lucide-react";
import AddSupplierForm from "@/components/suppliers/add-supplier-form";
import EditSupplierForm from "@/components/suppliers/edit-supplier-form";
import Sidebar from "@/components/sidebar";
import { deleteSupplier, getSuppliers } from "@/api/product/suppliers";
import { Supplier } from "@/types/supplier";
import SupplierDetail from "@/components/suppliers/supplier-detail";
import WelcomeUser from "@/components/welcome";

export default function SupplierPage() {
  const [activeTab] = useState<"Suppliers" | "Receivers">("Suppliers");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedSupplier, setSelectedSupplier] = useState<Supplier | null>(
    null
  );
  const [sidebarOpen, setSidebarOpen] = useState(false);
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

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    localStorage.removeItem("username");
    window.location.href = "/";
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
    <div className="h-screen flex overflow-hidden bg-gray-100">
      {/* Mobile Sidebar */}
      {sidebarOpen && (
        <div className="fixed inset-0 flex z-40 md:hidden">
          <button
            type="button"
            className="fixed inset-0 bg-gray-600 bg-opacity-75"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close sidebar overlay"
          />
          <div className="relative flex-1 flex flex-col max-w-xs w-full bg-white">
            <div className="absolute top-0 right-0 -mr-12 pt-2">
              <button
                type="button"
                className="ml-1 flex items-center justify-center h-10 w-10 rounded-full focus:outline-none focus:ring-2 focus:ring-inset focus:ring-white"
                onClick={() => setSidebarOpen(false)}
              >
                <X className="h-6 w-6 text-white" />
              </button>
            </div>
            <Sidebar
              currentPage="/dashboard/supplier"
              onLogout={handleLogout}
            />
          </div>
        </div>
      )}

      {/* Desktop Sidebar */}
      <div className="hidden md:flex md:flex-shrink-0">
        <div className="flex flex-col w-64">
          <Sidebar currentPage="/dashboard/supplier" onLogout={handleLogout} />
        </div>
      </div>

      {/* Main Content */}
      <div className="flex flex-col w-0 flex-1 overflow-hidden">
        {/* Header */}
        <div className="relative z-10 flex-shrink-0 flex h-16 bg-white shadow">
          <button
            type="button"
            className="px-4 border-r border-gray-200 text-gray-500 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-indigo-500 md:hidden"
            onClick={() => setSidebarOpen(true)}
          >
            <Menu className="h-6 w-6" />
          </button>

          <div className="flex-1 px-4 flex justify-between items-center">
            <div className="flex-1 flex">
              <h1 className="text-2xl font-semibold text-gray-900 flex items-center">
                <Truck className="h-8 w-8 mr-3 text-indigo-600" />
                Suppliers & Receivers
              </h1>
            </div>
            <div className="ml-4 flex items-center md:ml-6 space-x-4">
              <WelcomeUser />
            </div>
          </div>
        </div>

        {/* Page Content */}
        <main className="flex-1 relative overflow-y-auto focus:outline-none p-6">
          {/* Stats */}
          <div className="flex gap-6 mb-6">
            <div className="bg-white rounded-xl border shadow-sm flex-1 flex items-center p-6">
              <div className="bg-blue-50 rounded-full p-3 mr-4">
                <Truck className="h-6 w-6 text-blue-600" />
              </div>
              <div>
                <div className="text-gray-500 text-sm">Active Suppliers</div>
                <div className="text-2xl font-bold text-gray-900">
                  {suppliers.length}
                </div>
              </div>
            </div>
          </div>

          {/* Card */}
          <div className="bg-white rounded-xl border shadow-sm p-6">
            <div className="flex items-center justify-between mb-4 w-full">
              {/* Title */}
              <h2 className="text-xl font-bold text-gray-900">{activeTab}</h2>
              <div className="flex items-center gap-3">
                {/* Search */}
                <div className="relative w-64">
                  <input
                    type="text"
                    placeholder="Search"
                    className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md text-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    value={search}
                    onChange={(e) => {
                      setSearch(e.target.value);
                      setPage(1);
                    }}
                  />
                  <span className="absolute left-3 top-2.5 text-gray-400">
                    <svg
                      width={16}
                      height={16}
                      fill="none"
                      stroke="currentColor"
                      strokeWidth={2}
                      viewBox="0 0 24 24"
                    >
                      <circle cx={11} cy={11} r={8} />
                      <line x1={21} y1={21} x2={16.65} y2={16.65} />
                    </svg>
                  </span>
                </div>

                {/* Add Button */}
                <button
                  className="bg-blue-600 text-white px-5 py-2 rounded-md flex items-center hover:bg-blue-700"
                  onClick={() => setShowAddModal(true)}
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Add {activeTab.slice(0, -1)}
                </button>
              </div>
            </div>

            {/* Loading/Error */}
            {loading && (
              <div className="text-gray-500 text-sm p-4">Loading...</div>
            )}
            {error && !loading && (
              <div className="text-red-600 text-sm p-4">{error}</div>
            )}

            {/* Suppliers Table */}
            {activeTab === "Suppliers" &&
              !loading &&
              !error &&
              (pagedSuppliers.length === 0 ? (
                <div className="p-8 text-center">
                  <Truck className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">
                    No suppliers
                  </h3>
                  <p className="text-gray-600">Start by adding a supplier.</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="min-w-full text-sm">
                    <thead>
                      <tr className="bg-gray-50 text-gray-700 text-left">
                        <th className="py-3 px-4 font-medium">Name</th>
                        <th className="py-3 px-4 font-medium">Phone</th>
                        <th className="py-3 px-4 font-medium">Email</th>
                        <th className="py-3 px-4 font-medium">Address</th>
                        <th className="py-3 px-4 font-medium">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {pagedSuppliers.map((s) => (
                        <tr key={s.id} className="border-b last:border-b-0">
                          <td className="py-3 px-4 text-black">{s.name}</td>
                          <td className="py-3 px-4 text-black">
                            {s.phone || "-"}
                          </td>
                          <td className="py-3 px-4 text-black">
                            {s.email || "-"}
                          </td>
                          <td className="py-3 px-4 text-black">
                            {s.address || "-"}
                          </td>
                          <td className="py-3 px-4 text-black">
                            <div className="flex gap-2">
                              <button
                                onClick={() => handleViewClick(s)}
                                className="p-1 text-gray-700 hover:bg-gray-200 rounded"
                                title="View"
                              >
                                <Eye className="h-4 w-4" />
                              </button>
                              <button
                                onClick={() => handleEditClick(s)}
                                className="p-1 text-blue-600 hover:bg-blue-200 rounded"
                                title="Edit"
                              >
                                <Edit className="h-4 w-4" />
                              </button>
                              <button
                                onClick={() => handleDeleteClick(s.id)}
                                className="p-1 text-red-600 hover:bg-red-200 rounded"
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

            {/* Pagination */}
            {activeTab === "Suppliers" && totalPages > 1 && (
              <div className="flex justify-between items-center mt-4">
                <button
                  className="px-4 py-2 border rounded bg-gray-100 text-gray-700 disabled:opacity-50"
                  disabled={currentPage === 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                >
                  Previous
                </button>
                <span className="text-gray-500 text-sm">
                  Page {currentPage} of {totalPages}
                </span>
                <button
                  className="px-4 py-2 border rounded bg-gray-100 text-gray-700 disabled:opacity-50"
                  disabled={currentPage === totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                >
                  Next
                </button>
              </div>
            )}
          </div>

          {/* --- ALL YOUR MODALS --- */}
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
        </main>
      </div>
    </div>
  );
}
