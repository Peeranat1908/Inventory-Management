"use client";

import { useState, useEffect, type ReactNode } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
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
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {["k1", "k2", "k3", "k4"].map((key) => (
            <div
              key={key}
              className="bg-white rounded-lg border border-zinc-200 p-5 h-24"
            >
              <div className="h-3 bg-zinc-200 rounded w-20 mb-3" />
              <div className="h-6 bg-zinc-200 rounded w-16" />
            </div>
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          <div className="lg:col-span-2 bg-white rounded-lg border border-zinc-200 h-64" />
          <div className="bg-white rounded-lg border border-zinc-200 h-64" />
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
      {/* KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-lg border border-zinc-200 p-5">
          <p className="text-xs font-medium text-zinc-500">Total products</p>
          <p className="text-2xl font-semibold text-zinc-950 mt-1.5 font-mono-num">
            {stats.totalProducts.toLocaleString()}
          </p>
          <p className="text-xs text-zinc-500 mt-1">
            {stats.totalCategories} categories
          </p>
        </div>

        <div className="bg-white rounded-lg border border-zinc-200 p-5">
          <p className="text-xs font-medium text-zinc-500">Low stock</p>
          <p className="text-2xl font-semibold text-zinc-950 mt-1.5 font-mono-num">
            {stats.lowStockCount.toLocaleString()}
          </p>
          <p
            className={`text-xs mt-1 ${
              stats.lowStockCount > 0
                ? "text-amber-700 font-medium"
                : "text-emerald-700"
            }`}
          >
            {stats.lowStockCount > 0 ? "Below 10 units" : "Stock levels healthy"}
          </p>
        </div>

        <div className="bg-white rounded-lg border border-zinc-200 p-5 min-w-0">
          <p className="text-xs font-medium text-zinc-500">Top selling</p>
          <p
            className="text-lg font-semibold text-zinc-950 mt-2 truncate"
            title={stats.topProduct?.name || "N/A"}
          >
            {stats.topProduct ? stats.topProduct.name : "—"}
          </p>
          <p className="text-xs text-zinc-500 mt-1 font-mono-num">
            {stats.topProduct
              ? `${stats.topProduct.quantitySold.toLocaleString()} units ordered`
              : "No orders yet"}
          </p>
        </div>

        <div className="bg-white rounded-lg border border-zinc-200 p-5">
          <p className="text-xs font-medium text-zinc-500">
            {stats.totalUsers > 0 ? "Team members" : "Categories"}
          </p>
          <p className="text-2xl font-semibold text-zinc-950 mt-1.5 font-mono-num">
            {stats.totalUsers > 0
              ? stats.totalUsers.toLocaleString()
              : stats.totalCategories.toLocaleString()}
          </p>
          <p className="text-xs text-zinc-500 mt-1">
            {stats.totalUsers > 0 ? "Active accounts" : "Product groups"}
          </p>
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Recent Products */}
        <div className="lg:col-span-2 bg-white rounded-lg border border-zinc-200 overflow-hidden">
          <div className="px-5 py-3.5 border-b border-zinc-200 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-zinc-950">
              Recent products
            </h2>
            <Link
              href="/products"
              className="inline-flex items-center gap-1 text-xs font-medium text-[#337bb3] hover:text-[#296594]"
            >
              View inventory
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {stats.recentProducts.length === 0 ? (
            <div className="p-10 text-center text-xs text-zinc-500">
              No products in inventory yet.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full text-sm">
                <thead>
                  <tr className="bg-zinc-50 border-b border-zinc-200 text-left text-[11px] font-medium uppercase tracking-wider text-zinc-500">
                    <th className="py-2.5 px-5">Product</th>
                    <th className="py-2.5 px-4 text-right">Stock</th>
                    <th className="py-2.5 px-5 text-right">Unit price</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100">
                  {stats.recentProducts.map((p) => {
                    const qty = p.unit ?? 0;
                    const isLow = qty < 10;
                    return (
                      <tr
                        key={p.id}
                        className="hover:bg-zinc-50/80 transition-colors"
                      >
                        <td className="py-3 px-5">
                          <p className="text-sm font-medium text-zinc-900">
                            {p.name}
                          </p>
                          <p className="text-[11px] text-zinc-400 font-mono-num">
                            {p.id.slice(0, 8)}
                          </p>
                        </td>
                        <td className="py-3 px-4 text-right">
                          <span
                            className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium font-mono-num ${
                              isLow
                                ? "bg-red-50 text-red-700 border border-red-200/80"
                                : "bg-zinc-100 text-zinc-700"
                            }`}
                          >
                            {qty}
                          </span>
                        </td>
                        <td className="py-3 px-5 text-right text-sm text-zinc-700 font-mono-num">
                          {typeof p.price_per_unit === "number"
                            ? formatCurrency(p.price_per_unit)
                            : "—"}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Side Panels */}
        <div className="space-y-5">
          {/* Top Suppliers */}
          <div className="bg-white rounded-lg border border-zinc-200 p-5">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-sm font-semibold text-zinc-950">
                Top suppliers
              </h2>
              <Link
                href="/supplier"
                className="text-xs font-medium text-[#337bb3] hover:text-[#296594]"
              >
                All suppliers
              </Link>
            </div>

            {stats.topSuppliers.length === 0 ? (
              <p className="text-xs text-zinc-500 py-3">
                No supplier links yet.
              </p>
            ) : (
              <div className="space-y-3.5">
                {stats.topSuppliers.map((s) => {
                  const pct = Math.round(
                    (s.productCount / maxSupplierCount) * 100
                  );
                  return (
                    <div key={s.name}>
                      <div className="flex items-center justify-between text-xs mb-1">
                        <span
                          className="font-medium text-zinc-800 truncate pr-2"
                          title={s.name}
                        >
                          {s.name}
                        </span>
                        <span className="text-zinc-500 font-mono-num flex-shrink-0">
                          {s.productCount}
                        </span>
                      </div>
                      <div className="h-1.5 w-full rounded-full bg-zinc-100 overflow-hidden">
                        <div
                          className="h-full rounded-full bg-[#337bb3]"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Low Stock */}
          <div className="bg-white rounded-lg border border-zinc-200 p-5">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-sm font-semibold text-zinc-950">
                Low stock alerts
              </h2>
              <span className="text-xs text-zinc-500 font-mono-num">
                {stats.lowStockCount}
              </span>
            </div>

            {stats.lowStockItems.length === 0 ? (
              <p className="text-xs text-zinc-500 py-2">
                All items are above the minimum threshold.
              </p>
            ) : (
              <div className="divide-y divide-zinc-100">
                {stats.lowStockItems.map((item) => (
                  <div
                    key={item.id}
                    className="py-2 flex items-center justify-between gap-3 text-xs"
                  >
                    <span
                      className="text-zinc-800 truncate"
                      title={item.name}
                    >
                      {item.name}
                    </span>
                    <span className="font-medium text-red-600 font-mono-num flex-shrink-0">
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
      title="Overview"
      subtitle="Inventory summary"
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
