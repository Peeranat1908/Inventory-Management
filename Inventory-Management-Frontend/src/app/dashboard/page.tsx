"use client";

import { useState, useEffect, type ReactNode } from "react";
import Link from "next/link";
import {
  Package,
  Truck,
  TrendingUp,
  LayoutDashboard,
  AlertTriangle,
  Layers,
  Users,
  ArrowUpRight,
  Clock,
} from "lucide-react";
import AppShell from "@/components/app-shell";
import { getUsers } from "@/api/user/user";
import { getProducts } from "@/api/product/products";
import { getCategories } from "@/api/product/categories";
import { getOrders } from "@/api/order/orders";
import { getSuppliers } from "@/api/product/suppliers";
import type { Product } from "@/types/product";

interface DashboardStats {
  totalProducts: number;
  totalCategories: number;
  totalUsers: number;
  lowStockCount: number;
  lowStockItems: Product[];
  recentProducts: Product[];
  topSuppliers: { name: string; productCount: number }[];
  topProduct: { name: string; quantitySold: number } | null;
}

type DashboardLayoutProps = Readonly<{ children: ReactNode }>;

type DashboardOverviewProps = Readonly<{
  loading: boolean;
  stats: DashboardStats;
}>;

const formatCurrency = (amount: number) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(amount);

function DashboardOverview({ loading, stats }: DashboardOverviewProps) {
  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {["k1", "k2", "k3", "k4"].map((key) => (
            <div
              key={key}
              className="bg-white rounded-2xl border border-slate-200/80 p-6 h-32"
            >
              <div className="h-3.5 bg-slate-200 rounded w-24 mb-4" />
              <div className="h-8 bg-slate-200 rounded w-20" />
            </div>
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200/80 p-6 h-72" />
          <div className="bg-white rounded-2xl border border-slate-200/80 p-6 h-72" />
        </div>
      </div>
    );
  }

  const maxSupplierCount = Math.max(
    1,
    ...stats.topSuppliers.map((s) => s.productCount)
  );

  return (
    <div className="space-y-6">
      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {/* Total Products */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-2xs hover:shadow-md transition-shadow">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Total Products
              </p>
              <p className="text-3xl font-bold text-slate-900 mt-2 font-mono-num">
                {stats.totalProducts.toLocaleString()}
              </p>
              <p className="text-xs text-slate-500 mt-1.5">
                Across{" "}
                <span className="font-semibold text-slate-700">
                  {stats.totalCategories}
                </span>{" "}
                categories
              </p>
            </div>
            <div className="h-11 w-11 rounded-xl bg-indigo-50 border border-indigo-100 text-indigo-600 flex items-center justify-center">
              <Package className="h-5 w-5" />
            </div>
          </div>
        </div>

        {/* Low Stock Alerts */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-2xs hover:shadow-md transition-shadow">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Low Stock Items
              </p>
              <p className="text-3xl font-bold text-slate-900 mt-2 font-mono-num">
                {stats.lowStockCount.toLocaleString()}
              </p>
              <p className="text-xs mt-1.5">
                {stats.lowStockCount > 0 ? (
                  <span className="text-amber-600 font-medium">
                    Below 10 units threshold
                  </span>
                ) : (
                  <span className="text-emerald-600 font-medium">
                    All stock levels healthy
                  </span>
                )}
              </p>
            </div>
            <div
              className={`h-11 w-11 rounded-xl border flex items-center justify-center ${
                stats.lowStockCount > 0
                  ? "bg-amber-50 border-amber-100 text-amber-600"
                  : "bg-emerald-50 border-emerald-100 text-emerald-600"
              }`}
            >
              <AlertTriangle className="h-5 w-5" />
            </div>
          </div>
        </div>

        {/* Top Selling Product */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-2xs hover:shadow-md transition-shadow">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Top Selling
              </p>
              <p
                className="text-xl font-bold text-slate-900 mt-2 truncate"
                title={stats.topProduct?.name || "N/A"}
              >
                {stats.topProduct ? stats.topProduct.name : "N/A"}
              </p>
              <p className="text-xs text-emerald-600 font-medium mt-2 font-mono-num">
                {stats.topProduct
                  ? `${stats.topProduct.quantitySold.toLocaleString()} units ordered`
                  : "No order activity yet"}
              </p>
            </div>
            <div className="h-11 w-11 rounded-xl bg-emerald-50 border border-emerald-100 text-emerald-600 flex items-center justify-center flex-shrink-0">
              <TrendingUp className="h-5 w-5" />
            </div>
          </div>
        </div>

        {/* Team / Categories */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-2xs hover:shadow-md transition-shadow">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                {stats.totalUsers > 0 ? "Active Users" : "Categories"}
              </p>
              <p className="text-3xl font-bold text-slate-900 mt-2 font-mono-num">
                {stats.totalUsers > 0
                  ? stats.totalUsers.toLocaleString()
                  : stats.totalCategories.toLocaleString()}
              </p>
              <p className="text-xs text-slate-500 mt-1.5">
                {stats.totalUsers > 0
                  ? "Workspace team members"
                  : "Active product groups"}
              </p>
            </div>
            <div className="h-11 w-11 rounded-xl bg-sky-50 border border-sky-100 text-sky-600 flex items-center justify-center">
              {stats.totalUsers > 0 ? (
                <Users className="h-5 w-5" />
              ) : (
                <Layers className="h-5 w-5" />
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Main Analytics Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Products */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <Clock className="h-4 w-4 text-indigo-600" />
              <h2 className="text-sm font-semibold text-slate-900">
                Recently Added Products
              </h2>
            </div>
            <Link
              href="/products"
              className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-700"
            >
              View all
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {stats.recentProducts.length === 0 ? (
            <div className="p-10 text-center">
              <Package className="h-9 w-9 text-slate-300 mx-auto mb-2" />
              <p className="text-sm font-medium text-slate-700">
                No products in inventory yet
              </p>
              <p className="text-xs text-slate-500 mt-1">
                Add your first product to see stock insights here.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full text-sm">
                <thead>
                  <tr className="bg-slate-50/80 border-b border-slate-100 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                    <th className="py-3 px-6">Product</th>
                    <th className="py-3 px-4 text-right">Stock</th>
                    <th className="py-3 px-6 text-right">Unit Price</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {stats.recentProducts.map((p) => {
                    const qty = p.unit ?? 0;
                    const isLow = qty < 10;
                    return (
                      <tr
                        key={p.id}
                        className="hover:bg-slate-50/70 transition-colors"
                      >
                        <td className="py-3.5 px-6">
                          <p className="font-medium text-slate-900">{p.name}</p>
                          <p className="text-xs text-slate-400 font-mono-num truncate max-w-[200px]">
                            {p.id}
                          </p>
                        </td>
                        <td className="py-3.5 px-4 text-right">
                          <span
                            className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold font-mono-num ${
                              isLow
                                ? "bg-rose-50 text-rose-700 ring-1 ring-inset ring-rose-200"
                                : "bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-200"
                            }`}
                          >
                            {qty} units
                          </span>
                        </td>
                        <td className="py-3.5 px-6 text-right font-medium text-slate-700 font-mono-num">
                          {typeof p.price_per_unit === "number"
                            ? formatCurrency(p.price_per_unit)
                            : "-"}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Right Column: Top Suppliers & Low Stock */}
        <div className="space-y-6">
          {/* Top Suppliers */}
          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Truck className="h-4 w-4 text-indigo-600" />
                <h2 className="text-sm font-semibold text-slate-900">
                  Top Suppliers
                </h2>
              </div>
              <Link
                href="/supplier"
                className="text-xs font-semibold text-indigo-600 hover:text-indigo-700"
              >
                Manage
              </Link>
            </div>

            {stats.topSuppliers.length === 0 ? (
              <p className="text-xs text-slate-500 py-4 text-center">
                No supplier links yet
              </p>
            ) : (
              <div className="space-y-4">
                {stats.topSuppliers.map((s) => {
                  const pct = Math.round(
                    (s.productCount / maxSupplierCount) * 100
                  );
                  return (
                    <div key={s.name}>
                      <div className="flex items-center justify-between text-xs mb-1.5">
                        <span
                          className="font-medium text-slate-800 truncate pr-2"
                          title={s.name}
                        >
                          {s.name}
                        </span>
                        <span className="font-semibold text-slate-600 font-mono-num flex-shrink-0">
                          {s.productCount}{" "}
                          {s.productCount === 1 ? "SKU" : "SKUs"}
                        </span>
                      </div>
                      <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-sky-500 transition-all"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Low Stock Alerts */}
          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <AlertTriangle className="h-4 w-4 text-amber-500" />
                <h2 className="text-sm font-semibold text-slate-900">
                  Low Stock Alerts
                </h2>
              </div>
              <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200 font-mono-num">
                {stats.lowStockCount}
              </span>
            </div>

            {stats.lowStockItems.length === 0 ? (
              <p className="text-xs text-emerald-600 bg-emerald-50 border border-emerald-100 rounded-xl p-3 text-center font-medium">
                All products have sufficient stock
              </p>
            ) : (
              <div className="space-y-2.5">
                {stats.lowStockItems.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between gap-3 rounded-xl bg-slate-50 border border-slate-100 px-3.5 py-2.5"
                  >
                    <span
                      className="text-xs font-medium text-slate-800 truncate"
                      title={item.name}
                    >
                      {item.name}
                    </span>
                    <span className="text-xs font-semibold text-rose-600 font-mono-num flex-shrink-0">
                      {item.unit ?? 0} left
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function DashboardLayout({ children }: DashboardLayoutProps) {
  const [currentPage, setCurrentPage] = useState("/dashboard");
  const [dashboardStats, setDashboardStats] = useState<DashboardStats>({
    totalProducts: 0,
    totalCategories: 0,
    totalUsers: 0,
    lowStockCount: 0,
    lowStockItems: [],
    recentProducts: [],
    topSuppliers: [],
    topProduct: null,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      window.location.href = "/";
      return;
    }
    setCurrentPage(window.location.pathname);
    loadDashboardData(localStorage.getItem("token") || "");
  }, []);

  const buildNameMap = (
    items: any[] | null | undefined,
    idKey = "id",
    nameKey = "name"
  ): Record<string, string> => {
    const map: Record<string, string> = {};
    if (!items || !Array.isArray(items)) return map;
    for (const item of items) {
      if (item[idKey] && item[nameKey]) {
        map[item[idKey]] = item[nameKey];
      }
    }
    return map;
  };

  const computeProductStats = (products: Product[], stats: DashboardStats) => {
    stats.totalProducts = products.length;
    const lowStock = products.filter((p) => (p.unit ?? 0) < 10);
    stats.lowStockCount = lowStock.length;
    stats.lowStockItems = lowStock.slice(0, 5);
    stats.recentProducts = products.slice(-5).reverse();
  };

  const computeTopSuppliers = (
    products: Product[],
    supplierNameById: Record<string, string>,
    stats: DashboardStats
  ) => {
    const counts: Record<string, number> = {};
    for (const product of products) {
      if (product.supplier_id) {
        counts[product.supplier_id] = (counts[product.supplier_id] || 0) + 1;
      }
    }
    const sorted = Object.entries(counts)
      .map(([id, count]) => ({
        name: supplierNameById[id] || `Supplier ${id.slice(0, 8)}`,
        productCount: count,
      }))
      .sort((a, b) => b.productCount - a.productCount);
    stats.topSuppliers = sorted.slice(0, 4);
  };

  const computeProductSoldCounts = (
    orders: any[] | null | undefined
  ): Record<string, number> => {
    const counts: Record<string, number> = {};
    if (!orders || !Array.isArray(orders)) return counts;
    for (const order of orders) {
      if (order.products && Array.isArray(order.products)) {
        for (const productId of order.products) {
          counts[productId] = (counts[productId] || 0) + 1;
        }
      }
    }
    return counts;
  };

  const findTopProduct = (
    soldCounts: Record<string, number>,
    productNameById: Record<string, string>
  ): { name: string; quantitySold: number } | null => {
    let topId: string | null = null;
    let maxSold = 0;
    for (const [id, count] of Object.entries(soldCounts)) {
      if (count > maxSold) {
        maxSold = count;
        topId = id;
      }
    }
    if (!topId) return null;
    return {
      name: productNameById[topId] || `Product ${topId.slice(0, 8)}`,
      quantitySold: maxSold,
    };
  };

  const loadDashboardData = async (token: string) => {
    try {
      const [products, categories, users, orders, suppliers] =
        await Promise.all([
          getProducts(),
          getCategories(),
          getUsers(token).catch(() => []),
          getOrders(token),
          getSuppliers(token),
        ]);

      const stats: DashboardStats = {
        totalProducts: 0,
        totalCategories: 0,
        totalUsers: 0,
        lowStockCount: 0,
        lowStockItems: [],
        recentProducts: [],
        topSuppliers: [],
        topProduct: null,
      };

      const supplierNameById = buildNameMap(suppliers);
      const productNameById = buildNameMap(products);

      if (products && Array.isArray(products)) {
        computeProductStats(products, stats);
        computeTopSuppliers(products, supplierNameById, stats);
      }

      if (categories && Array.isArray(categories)) {
        stats.totalCategories = categories.length;
      }
      if (users && Array.isArray(users)) {
        stats.totalUsers = users.length;
      }

      const soldCounts = computeProductSoldCounts(orders);
      stats.topProduct = findTopProduct(soldCounts, productNameById);

      setDashboardStats(stats);
    } catch (error) {
      console.error("Error loading dashboard data:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AppShell
      title="Dashboard Overview"
      subtitle="Real-time summary of your inventory, orders, and suppliers"
      icon={<LayoutDashboard className="h-5 w-5" />}
      currentPage={currentPage}
      ariaBusy={loading}
    >
      {currentPage === "/dashboard" ? (
        <DashboardOverview loading={loading} stats={dashboardStats} />
      ) : (
        children
      )}
    </AppShell>
  );
}
