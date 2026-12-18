"use client";

import { useState, useEffect, useMemo } from "react";
import {
  Search,
  Plus,
  Eye,
  Trash2,
  Edit,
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
      subtitle="Purchase & fulfillment tracking"
      currentPage="/orders"
      ariaBusy={loadingOrders}
    >
      <div className="space-y-5">
        {/* KPI Strip */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-white rounded-lg border border-zinc-200 p-5">
            <p className="text-xs font-medium text-zinc-500">Total orders</p>
            <p className="text-2xl font-semibold text-zinc-950 mt-1.5 font-mono-num">
              {statistics.totalOrders.toLocaleString()}
            </p>
          </div>

          <div className="bg-white rounded-lg border border-zinc-200 p-5">
            <p className="text-xs font-medium text-zinc-500">
              Shipped / completed
            </p>
            <p className="text-2xl font-semibold text-zinc-950 mt-1.5 font-mono-num">
              {statistics.deliveredOrders.toLocaleString()}
            </p>
          </div>

          <div className="bg-white rounded-lg border border-zinc-200 p-5">
            <p className="text-xs font-medium text-zinc-500">Total value</p>
            <p className="text-2xl font-semibold text-zinc-950 mt-1.5 font-mono-num">
              {formatCurrency(statistics.totalValue)}
            </p>
          </div>
        </div>

        {/* Orders Card */}
        <div className="bg-white rounded-lg border border-zinc-200 overflow-hidden">
          <div className="p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <h2 className="text-sm font-semibold text-zinc-950">
              All orders{" "}
              <span className="text-zinc-400 font-normal font-mono-num ml-1">
                ({filteredOrders.length})
              </span>
            </h2>
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative flex-1 sm:flex-initial sm:w-56">
                <Search className="h-3.5 w-3.5 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Search orders..."
                  value={searchTerm}
                  onChange={(e) => {
                    setSearchTerm(e.target.value);
                    setPage(1);
                  }}
                  aria-label="Search orders"
                  className="w-full pl-8 pr-3 py-1.5 text-xs bg-white border border-zinc-200 rounded-md text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-[#337bb3] focus:ring-2 focus:ring-[#337bb3]/15 transition"
                />
              </div>

              <OrderExportButton
                orders={pagedOrders}
                productNameById={productNameById}
              />

              <button
                onClick={() => setShowAddOrder(true)}
                className="inline-flex items-center gap-1.5 bg-[#337bb3] hover:bg-[#296594] text-white text-xs font-medium px-3.5 py-1.5 rounded-md transition cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Create order</span>
              </button>
            </div>
          </div>

          {loadingOrders ? (
            <div className="divide-y divide-zinc-100 animate-pulse">
              {[1, 2, 3, 4].map((n) => (
                <div key={n} className="grid grid-cols-7 gap-4 px-5 py-3.5">
                  {[1, 2, 3, 4, 5, 6, 7].map((c) => (
                    <div key={c} className="h-4 bg-zinc-200 rounded w-3/4" />
                  ))}
                </div>
              ))}
            </div>
          ) : pagedOrders.length === 0 ? (
            <div className="py-14 px-6 text-center">
              <p className="text-sm font-medium text-zinc-900">No orders found</p>
              <p className="text-xs text-zinc-500 mt-1">
                Create your first order to begin tracking fulfillment.
              </p>
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="min-w-full text-sm">
                  <thead>
                    <tr className="bg-zinc-50 border-y border-zinc-200 text-zinc-500 text-left text-[11px] font-medium uppercase tracking-wider">
                      <th className="py-2.5 px-5">Order ID</th>
                      <th className="py-2.5 px-4">Order name</th>
                      <th className="py-2.5 px-4">Status</th>
                      <th className="py-2.5 px-4">Date</th>
                      <th className="py-2.5 px-4">Customer</th>
                      <th className="py-2.5 px-4">Total</th>
                      <th className="py-2.5 px-5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-100">
                    {pagedOrders.map((o) => (
                      <tr
                        key={o.id}
                        className="hover:bg-zinc-50/80 transition-colors"
                      >
                        <td
                          className="py-3 px-5 text-xs text-zinc-400 font-mono-num"
                          title={o.id}
                        >
                          {o.id.length > 10 ? o.id.slice(0, 8) : o.id}
                        </td>
                        <td className="py-3 px-4 font-medium text-zinc-950">
                          {o.name}
                        </td>
                        <td className="py-3 px-4">
                          <span
                            className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium capitalize ${
                              statusStyles[o.status ?? "pending"]
                            }`}
                          >
                            {o.status || "pending"}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-zinc-500 text-xs font-mono-num">
                          {o.created_at
                            ? new Date(o.created_at).toLocaleDateString()
                            : "—"}
                        </td>
                        <td className="py-3 px-4 text-zinc-700">
                          {o.user_name || "—"}
                        </td>
                        <td className="py-3 px-4 font-medium text-zinc-900 font-mono-num">
                          {formatCurrency(o.total_cost || 0)}
                        </td>
                        <td className="py-3 px-5">
                          <div className="flex items-center justify-end gap-1">
                            <button
                              onClick={() => handleView(o)}
                              className="p-1.5 text-zinc-500 hover:text-zinc-900 hover:bg-zinc-100 rounded transition-colors cursor-pointer"
                              title="View Order"
                            >
                              <Eye className="h-4 w-4" />
                            </button>
                            <button
                              onClick={() => handleEdit(o)}
                              className="p-1.5 text-[#337bb3] hover:bg-[#eef5fa] rounded transition-colors cursor-pointer"
                              title="Edit Order"
                            >
                              <Edit className="h-4 w-4" />
                            </button>
                            <button
                              onClick={() => handleDelete(o)}
                              className="p-1.5 text-zinc-500 hover:text-red-600 hover:bg-red-50 rounded transition-colors cursor-pointer"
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
