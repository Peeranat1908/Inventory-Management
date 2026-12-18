"use client";

import { useState, useEffect, useMemo } from "react";
import {
  Search,
  Plus,
  ShoppingCart,
  Eye,
  Trash2,
  Edit,
  CheckCircle2,
  DollarSign,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import AppShell from "@/components/app-shell";
import CreateOrderForm from "@/components/orders/create-order-form";
import type { Order } from "@/types/order";
import { getOrders, deleteOrder } from "@/api/order/orders";
import OrderDetail from "@/components/orders/order-detail";
import type { Product } from "@/types/product";
import EditOrderForm from "@/components/orders/edit-order-form";
import { statusStyles } from "@/types/orderstatus";
import OrderExportButton from "@/components/orders/order-export";
import { getProducts } from "@/api/product/products";

export default function OrdersPage() {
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

  const handleView = (order: Order) => {
    setSelectedOrder(order);
    setDetailsOpen(true);
  };

  const handleEdit = (order: Order) => {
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
    <AppShell
      title="Orders"
      subtitle="Track purchase orders, fulfillment statuses, and order revenue"
      icon={<ShoppingCart className="h-5 w-5" />}
      currentPage="/orders"
      ariaBusy={loadingOrders}
    >
      <div className="space-y-6">
        {/* KPI Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs p-5 flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Total Orders
              </p>
              <p className="text-3xl font-bold text-slate-900 mt-1.5 font-mono-num">
                {statistics.totalOrders.toLocaleString()}
              </p>
            </div>
            <div className="h-11 w-11 rounded-xl bg-indigo-50 border border-indigo-100 text-indigo-600 flex items-center justify-center">
              <ShoppingCart className="h-5 w-5" />
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs p-5 flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Shipped / Completed
              </p>
              <p className="text-3xl font-bold text-slate-900 mt-1.5 font-mono-num">
                {statistics.deliveredOrders.toLocaleString()}
              </p>
            </div>
            <div className="h-11 w-11 rounded-xl bg-emerald-50 border border-emerald-100 text-emerald-600 flex items-center justify-center">
              <CheckCircle2 className="h-5 w-5" />
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs p-5 flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Total Order Value
              </p>
              <p className="text-3xl font-bold text-slate-900 mt-1.5 font-mono-num">
                {formatCurrency(statistics.totalValue)}
              </p>
            </div>
            <div className="h-11 w-11 rounded-xl bg-purple-50 border border-purple-100 text-purple-600 flex items-center justify-center">
              <DollarSign className="h-5 w-5" />
            </div>
          </div>
        </div>

        {/* Orders Card */}
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden">
          <div className="p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                Order List
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                {filteredOrders.length} orders found
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2.5">
              <div className="relative flex-1 sm:flex-initial sm:w-64">
                <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Search orders..."
                  value={searchTerm}
                  onChange={(e) => {
                    setSearchTerm(e.target.value);
                    setPage(1);
                  }}
                  aria-label="Search orders"
                  className="w-full pl-9 pr-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl text-slate-800 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition"
                />
              </div>

              <OrderExportButton
                orders={pagedOrders}
                productNameById={productNameById}
              />

              <button
                onClick={() => setShowAddOrder(true)}
                className="inline-flex items-center gap-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold px-4 py-2 rounded-xl shadow-xs shadow-indigo-600/20 transition cursor-pointer"
              >
                <Plus className="h-4 w-4" />
                <span>Create Order</span>
              </button>
            </div>
          </div>

          {loadingOrders ? (
            <div className="divide-y divide-slate-100 animate-pulse">
              {[1, 2, 3, 4].map((n) => (
                <div key={n} className="grid grid-cols-7 gap-4 px-6 py-4">
                  {[1, 2, 3, 4, 5, 6, 7].map((c) => (
                    <div key={c} className="h-4 bg-slate-200 rounded w-3/4" />
                  ))}
                </div>
              ))}
            </div>
          ) : pagedOrders.length === 0 ? (
            <div className="py-16 px-6 text-center">
              <div className="h-12 w-12 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto mb-3">
                <ShoppingCart className="h-6 w-6" />
              </div>
              <h3 className="text-sm font-semibold text-slate-900">
                No orders found
              </h3>
              <p className="text-xs text-slate-500 mt-1">
                Start by creating your first order.
              </p>
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="min-w-full text-sm">
                  <thead>
                    <tr className="bg-slate-50/80 border-y border-slate-100 text-slate-500 text-left text-xs font-semibold uppercase tracking-wider">
                      <th className="py-3.5 px-6">Order ID</th>
                      <th className="py-3.5 px-4">Order Name</th>
                      <th className="py-3.5 px-4">Status</th>
                      <th className="py-3.5 px-4">Date</th>
                      <th className="py-3.5 px-4">Customer</th>
                      <th className="py-3.5 px-4">Total Cost</th>
                      <th className="py-3.5 px-6 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {pagedOrders.map((o) => (
                      <tr
                        key={o.id}
                        className="hover:bg-slate-50/80 transition-colors"
                      >
                        <td
                          className="py-3.5 px-6 text-xs text-slate-500 font-mono-num"
                          title={o.id}
                        >
                          {o.id.length > 12 ? `${o.id.slice(0, 8)}...` : o.id}
                        </td>
                        <td className="py-3.5 px-4 font-semibold text-slate-900">
                          {o.name}
                        </td>
                        <td className="py-3.5 px-4">
                          <span
                            className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold capitalize ${
                              statusStyles[o.status ?? "pending"]
                            }`}
                          >
                            {o.status || "pending"}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 text-slate-600 text-xs font-mono-num">
                          {o.created_at
                            ? new Date(o.created_at).toLocaleDateString()
                            : "—"}
                        </td>
                        <td className="py-3.5 px-4 text-slate-700">
                          {o.user_name || "—"}
                        </td>
                        <td className="py-3.5 px-4 font-semibold text-slate-900 font-mono-num">
                          {formatCurrency(o.total_cost || 0)}
                        </td>
                        <td className="py-3.5 px-6">
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              onClick={() => handleView(o)}
                              className="p-1.5 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
                              title="View Order"
                            >
                              <Eye className="h-4 w-4" />
                            </button>
                            <button
                              onClick={() => handleEdit(o)}
                              className="p-1.5 text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors cursor-pointer"
                              title="Edit Order"
                            >
                              <Edit className="h-4 w-4" />
                            </button>
                            <button
                              onClick={() => handleDelete(o)}
                              className="p-1.5 text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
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
            </>
          )}
        </div>
      </div>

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
    </AppShell>
  );
}
