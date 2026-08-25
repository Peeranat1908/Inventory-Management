"use client";

import { useState, useEffect, useMemo } from "react";
import {
  Search,
  Plus,
  ShoppingCart,
  Menu,
  X,
  Eye,
  Trash2,
  Edit,
} from "lucide-react";
import Sidebar from "@/components/sidebar";
import CreateOrderForm from "@/components/orders/create-order-form";
import type { Order } from "@/types/order";
import { getOrders, deleteOrder } from "@/api/order/orders";
import OrderDetail from "@/components/orders/order-detail";
import type { Product } from "@/types/product";
import EditOrderForm from "@/components/orders/edit-order-form";
import WelcomeUser from "@/components/welcome";
import { statusStyles } from "@/types/orderstatus";
import OrderExportButton from "@/components/orders/order-export";
import { getProducts } from "@/api/product/products";

export default function OrdersPage() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [orders, setOrders] = useState<Order[]>([]);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [page, setPage] = useState(1);
  const pageSize = 10;
  const [loadingOrders, setLoadingOrders] = useState(false);
  const [products, setProducts] = useState<Product[]>([]);

  const [statistics, setStatistics] = useState({
    totalOrders: 0,
    deliveredOrders: 0,
    totalValue: 0,
  });

  const [showAddOrder, setShowAddOrder] = useState(false);

  const loadOrders = async () => {
    try {
      setLoadingOrders(true);
      const token = localStorage.getItem("token") || undefined;
      const data = await getOrders(token);
      setOrders(data || []);
      const totalValue = data.reduce(
        (sum: number, o: Order) => sum + (o.total_cost || 0),
        0
      );
      const delivered = data.filter(
        (o: Order) => o.status === "completed" || o.status === "shipped"
      ).length;

      setStatistics({
        totalOrders: data.length,
        deliveredOrders: delivered,
        totalValue: totalValue,
      });
    } catch (err) {
      console.error("Failed to load orders:", err);
      setOrders([]);
    } finally {
      setLoadingOrders(false);
    }
  };

  useEffect(() => {
    loadOrders();
  }, []);
  useEffect(() => {
    (async () => {
      try {
        const list = await getProducts();
        setProducts(Array.isArray(list) ? list : []);
      } catch {
        setProducts([]);
      }
    })();
  }, []);

  const productMap = useMemo(() => {
    const map = new Map<string, Product>();
    for (const p of products) {
      const k = (p as any).id ?? (p as any).product_id;
      if (k) map.set(String(k), p);
      if ((p as any).product_id) map.set(String((p as any).product_id), p);
      if ((p as any).id) map.set(String((p as any).id), p);
    }
    return map;
  }, [products]);

  const productNameById = useMemo(() => {
    const rec: Record<string, string> = {};
    for (const p of products) {
      const idA = (p as any).id;
      const idB = (p as any).product_id;
      if (idA != null) rec[String(idA)] = p.name ?? "";
      if (idB != null) rec[String(idB)] = p.name ?? "";
    }
    return rec;
  }, [products]);

  const getActivityTime = (o: Order) => {
    const t = o.updated_at || o.created_at || "";
    return t ? new Date(t).getTime() : 0;
  };

  const filteredOrders = useMemo(() => {
    const list = !searchTerm.trim()
      ? orders
      : orders.filter((o) => {
          const q = searchTerm.toLowerCase();
          return (
            o.id.toLowerCase().includes(q) ||
            o.name.toLowerCase().includes(q) ||
            (o.status?.toLowerCase().includes(q) ?? false) ||
            (o.user_name?.toLowerCase().includes(q) ?? false)
          );
        });
    return [...list].sort((a, b) => getActivityTime(b) - getActivityTime(a));
  }, [orders, searchTerm]);

  const totalPages = Math.max(1, Math.ceil(filteredOrders.length / pageSize));
  const currentPage = Math.min(Math.max(page, 1), totalPages);
  const pagedOrders = filteredOrders.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  const formatCurrency = (amount: number) =>
    new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(amount);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    localStorage.removeItem("username");
    window.location.href = "/";
  };

  const handleView = (order: Order) => {
    console.log("View order:", order.id);
    setSelectedOrder(order);
    setDetailsOpen(true);
  };

  const handleEdit = (order: Order) => {
    console.log("Edit order:", order.id);
    setSelectedOrder(order);
    setEditOpen(true);
  };

  const handleDelete = async (order: Order) => {
    if (confirm(`Are you sure you want to delete order ${order.name}?`)) {
      try {
        const token = localStorage.getItem("token") || "";

        await deleteOrder(order.id, token);
        await loadOrders();
      } catch (err: any) {
        alert(`Delete failed: ${err.message || err}`);
      }
    }
  };

  return (
    <div className="h-screen flex overflow-hidden bg-gray-100">
      {/* Mobile Sidebar */}
      {sidebarOpen && (
        <div className="fixed inset-0 flex z-40 md:hidden">
          <button
            type="button"
            aria-label="Close sidebar overlay"
            className="fixed inset-0 bg-gray-600 bg-opacity-75"
            onClick={() => setSidebarOpen(false)}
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
            <Sidebar currentPage="/orders" onLogout={handleLogout} />
          </div>
        </div>
      )}

      {/* Desktop Sidebar */}
      <div className="hidden md:flex md:flex-shrink-0">
        <div className="flex flex-col w-64">
          <Sidebar currentPage="/orders" onLogout={handleLogout} />
        </div>
      </div>

      {/* Main */}
      <div className="flex flex-col w-0 flex-1 overflow-hidden">
        {/* Header */}
        <div className="relative z-10 flex-shrink-0 flex h-16 bg-white shadow">
          <button
            type="button"
            className="px-4 border-r border-gray-200 text-gray-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 md:hidden"
            onClick={() => setSidebarOpen(true)}
          >
            <Menu className="h-6 w-6" />
          </button>
          <div className="flex-1 px-4 flex justify-between items-center">
            <div className="flex-1 flex">
              <h1 className="text-2xl font-semibold text-gray-900 flex items-center">
                <ShoppingCart className="h-8 w-8 mr-3 text-indigo-600" />
                Order Management
              </h1>
            </div>
            <div className="ml-4 flex items-center md:ml-6 space-x-4">
              <WelcomeUser />
            </div>
          </div>
        </div>

        {/* Content */}
        <main
          className="flex-1 relative overflow-y-auto focus:outline-none p-6 bg-gray-50"
          aria-busy={loadingOrders}
        >
          {/* Stats */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <div className="bg-white rounded-xl border shadow-sm p-6 flex items-center">
              <div className="p-3 rounded-full bg-blue-100 mr-4">
                <ShoppingCart className="h-6 w-6 text-blue-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Total Orders</p>
                <p className="text-2xl font-bold text-gray-900">
                  {statistics.totalOrders}
                </p>
              </div>
            </div>
            <div className="bg-white rounded-xl border shadow-sm p-6 flex items-center">
              <div className="p-3 rounded-full bg-green-100 mr-4">
                <ShoppingCart className="h-6 w-6 text-green-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Delivered / Completed</p>
                <p className="text-2xl font-bold text-gray-900">
                  {statistics.deliveredOrders}
                </p>
              </div>
            </div>
            <div className="bg-white rounded-xl border shadow-sm p-6 flex items-center">
              <div className="p-3 rounded-full bg-purple-100 mr-4">
                <ShoppingCart className="h-6 w-6 text-purple-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Total Value</p>
                <p className="text-2xl font-bold text-gray-900">
                  {formatCurrency(statistics.totalValue)}
                </p>
              </div>
            </div>
          </div>

          {/* Orders Card */}
          <div className="bg-white rounded-xl border shadow-sm p-6">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-4">
              <h2 className="text-xl font-bold text-gray-900">Orders</h2>
              <div className="flex items-center gap-3">
                <div className="relative">
                  <Search className="h-4 w-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    placeholder="Search"
                    value={searchTerm}
                    onChange={(e) => {
                      setSearchTerm(e.target.value);
                      setPage(1);
                    }}
                    aria-label="Search orders"
                    className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md text-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <button
                  onClick={() => setShowAddOrder(true)}
                  className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md flex items-center"
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Create
                </button>
                <OrderExportButton
                  orders={pagedOrders}
                  productNameById={productNameById}
                />{" "}
              </div>
            </div>

            {/* Table / Empty */}
            {pagedOrders.length === 0 ? (
              <div className="p-8 text-center">
                <ShoppingCart className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">
                  No Order found
                  <p className="text-gray-600 mb-4">
                    Start by creating an order.
                  </p>
                </h3>
              </div>
            ) : (
              <>
                <div className="overflow-x-auto">
                  <table className="min-w-full text-sm">
                    <thead>
                      <tr className="bg-gray-50 text-gray-700 text-left">
                        <th className="py-3 px-4 font-medium">Order ID</th>
                        <th className="py-3 px-4 font-medium">Order Name</th>
                        <th className="py-3 px-4 font-medium">Status</th>
                        <th className="py-3 px-4 font-medium">Date</th>
                        <th className="py-3 px-4 font-medium">User Name</th>
                        <th className="py-3 px-4 font-medium">Total Cost</th>
                        <th className="py-3 px-4 font-medium">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {pagedOrders.map((o) => (
                        <tr key={o.id} className="border-b last:border-b-0">
                          <td className="py-3 px-4 text-black">{o.id}</td>
                          <td className="py-3 px-4 text-black">{o.name}</td>
                          <td className="py-3 px-4">
                            <span
                              className={`text-xs px-2 py-1 rounded ${
                                statusStyles[o.status ?? "pending"]
                              }`}
                            >
                              {o.status || "pending"}
                            </span>
                          </td>
                          <td className="py-3 px-4 text-black">
                            {new Date(o.created_at || "").toLocaleDateString()}
                          </td>
                          <td className="py-3 px-4 text-black">
                            {o.user_name || "-"}
                          </td>
                          <td className="py-3 px-4 text-black">
                            {formatCurrency(o.total_cost || 0)}
                          </td>
                          <td className="py-3 px-4">
                            <div className="flex items-center space-x-3">
                              {/* ปุ่ม View */}
                              <button
                                onClick={() => handleView(o)}
                                className="p-1 text-gray-700 hover:bg-gray-200 rounded"
                                title="View Order"
                              >
                                <Eye className="h-4 w-4" />
                              </button>

                              {/* ปุ่ม Edit */}
                              <button
                                onClick={() => handleEdit(o)}
                                className="p-1 text-blue-600 hover:bg-blue-200 rounded"
                                title="Edit Order"
                              >
                                <Edit className="h-4 w-4" />
                              </button>

                              {/* ปุ่ม Delete */}
                              <button
                                onClick={() => handleDelete(o)}
                                className="p-1 text-red-600 hover:bg-red-200 rounded"
                                title="Delete Order"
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

                {/* Pagination */}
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
              </>
            )}
          </div>
        </main>
      </div>

      {/* Create Order Modal */}
      <CreateOrderForm
        open={showAddOrder}
        onClose={() => setShowAddOrder(false)}
        onCreated={async () => {
          setShowAddOrder(false);
          await loadOrders();
        }}
      />

      <EditOrderForm
        open={editOpen}
        onClose={() => setEditOpen(false)}
        order={selectedOrder}
        onUpdated={async () => {
          setEditOpen(false);
          await loadOrders();
        }}
      />

      <OrderDetail
        open={detailsOpen}
        onClose={() => setDetailsOpen(false)}
        order={selectedOrder}
        productMap={productMap}
      />
    </div>
  );
}
