"use client";

import { useState, useEffect, type ReactNode } from "react";
import { Package, Menu, Truck, TrendingUp } from "lucide-react";
import Sidebar from "@/components/sidebar";
import { getUsers } from "@/api/user/user";
import { getProducts } from "@/api/product/products";
import { getCategories } from "@/api/product/categories";
import { getOrders } from "@/api/order/orders";
import { getSuppliers } from "@/api/product/suppliers";
import type { Product } from "@/types/product";
import WelcomeUser from "@/components/welcome";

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

function DashboardOverview({ loading, stats }: DashboardOverviewProps) {
  const skeletonKeys = ["total", "categories", "users", "value"];
  return (
    <div className="p-6">
      {loading ? (
        <div className="animate-pulse">
          <div className="h-4 bg-gray-200 rounded w-1/4 mb-4"></div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {skeletonKeys.map((key) => (
              <div
                key={key}
                className="bg-white p-6 rounded-lg shadow h-24"
              ></div>
            ))}
          </div>
        </div>
      ) : (
        <>
          <div className="mb-6">
            <h2 className="text-2xl font-bold text-gray-900">
              Dashboard Overview
            </h2>
            <p className="text-gray-600">
              Overview of your inventory, orders, and projects
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            {/* Total Products */}
            <div className="bg-white rounded-lg p-6 shadow-sm border">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-600 text-sm font-medium">
                    Total Products
                  </p>
                  <p className="text-3xl font-bold text-gray-900 mt-1">
                    {stats.totalProducts.toLocaleString()}
                  </p>
                  <p className="text-blue-500 text-sm mt-1">From database</p>
                </div>
                <Package className="h-12 w-12 text-blue-600" />
              </div>
            </div>

            {/* Categories */}
            {stats.totalCategories > 0 && (
              <div className="bg-white rounded-lg p-6 shadow-sm border">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-600 text-sm font-medium">
                      Categories
                    </p>
                    <p className="text-3xl font-bold text-gray-900 mt-1">
                      {stats.totalCategories}
                    </p>
                    <p className="text-blue-500 text-sm mt-1">
                      Product categories
                    </p>
                  </div>
                  <Package className="h-12 w-12 text-green-600" />
                </div>
              </div>
            )}

            {/* Total Users */}
            {stats.totalUsers > 0 && (
              <div className="bg-white rounded-lg p-6 shadow-sm border">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-600 text-sm font-medium">
                      Total Users
                    </p>
                    <p className="text-3xl font-bold text-gray-900 mt-1">
                      {stats.totalUsers}
                    </p>
                    <p className="text-blue-500 text-sm mt-1">System users</p>
                  </div>
                  <Package className="h-12 w-12 text-purple-600" />
                </div>
              </div>
            )}

            {/* Top Selling Product */}
            <div className="bg-white rounded-lg p-6 shadow-sm border">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-600 text-sm font-medium">
                    Top Selling Product
                  </p>
                  {stats.topProduct ? (
                    <>
                      <p
                        className="text-xl font-bold text-gray-900 mt-1 truncate"
                        title={stats.topProduct.name}
                      >
                        {stats.topProduct.name}
                      </p>
                      <p className="text-blue-500 text-sm mt-1">
                        {stats.topProduct.quantitySold.toLocaleString()} units
                        sold
                      </p>
                    </>
                  ) : (
                    <>
                      <p
                        className="text-xl font-bold text-gray-900 mt-1 truncate"
                        title="N/A"
                      >
                        N/A
                      </p>
                      <p className="text-blue-500 text-sm mt-1">0 units sold</p>
                    </>
                  )}
                </div>
                <TrendingUp className="h-12 w-12 text-teal-600" />
              </div>
            </div>

            {/* Top Suppliers */}
            <div className="bg-white rounded-lg p-6 shadow-sm border">
              <div className="flex items-center justify-between mb-2">
                <div>
                  <p className="text-gray-600 text-sm font-medium">
                    Top Suppliers
                  </p>
                  <p className="text-gray-600 text-sm">(By unique products)</p>
                </div>
                <Truck className="h-12 w-12 text-indigo-600" />
              </div>
              <div className="space-y-1">
                {stats.topSuppliers.length > 0 ? (
                  stats.topSuppliers.map((s, i) => (
                    <div
                      key={s.name}
                      className="flex justify-between items-center text-sm"
                    >
                      <span className="text-gray-800 truncate" title={s.name}>
                        {i + 1}. {s.name}
                      </span>
                      <span className="font-medium text-gray-900">
                        {s.productCount}
                      </span>
                    </div>
                  ))
                ) : (
                  <div className="flex justify-between items-center text-sm">
                    <span className="text-gray-800 truncate" title="N/A">
                      N/A
                    </span>
                    <span className="font-medium text-gray-900">0</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

export default function DashboardLayout({ children }: DashboardLayoutProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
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

  // Helper: สร้าง name map จาก array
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

  // Helper: คำนวณ product stats และ low stock
  const computeProductStats = (products: Product[], stats: DashboardStats) => {
    stats.totalProducts = products.length;
    const lowStock = products.filter((p) => (p.unit ?? 0) < 10);
    stats.lowStockCount = lowStock.length;
    stats.lowStockItems = lowStock.slice(0, 5);
    stats.recentProducts = products.slice(-5).reverse();
  };

  // Helper: คำนวณ Top Suppliers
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
        name: supplierNameById[id] || `Supplier ID: ${id}`,
        productCount: count,
      }))
      .sort((a, b) => b.productCount - a.productCount);
    stats.topSuppliers = sorted.slice(0, 3);
  };

  // Helper: คำนวณจำนวนขายแต่ละ product จาก orders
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

  // Helper: หา Top Selling Product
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
      name: productNameById[topId] || `Product ID: ${topId}`,
      quantitySold: maxSold,
    };
  };

  const loadDashboardData = async (token: string) => {
    try {
      const [products, categories, users, orders, suppliers] =
        await Promise.all([
          getProducts(),
          getCategories(),
          getUsers(token),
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

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    localStorage.removeItem("username");
    window.location.href = "/";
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
            <Sidebar currentPage={currentPage} onLogout={handleLogout} />
          </div>
        </div>
      )}

      {/* Desktop Sidebar */}
      <div className="hidden md:flex md:flex-shrink-0">
        <div className="flex flex-col w-64">
          <Sidebar currentPage={currentPage} onLogout={handleLogout} />
        </div>
      </div>

      {/* Main content */}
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
                <Package className="h-8 w-8 mr-3 text-indigo-600" />
                Inventory Management
              </h1>
            </div>

            <div className="ml-4 flex items-center md:ml-6 space-x-4">
              <WelcomeUser />
            </div>
          </div>
        </div>

        {/* Page content */}
        <main className="flex-1 relative overflow-y-auto focus:outline-none">
          {currentPage === "/dashboard" ? (
            <DashboardOverview loading={loading} stats={dashboardStats} />
          ) : (
            children
          )}
        </main>
      </div>
    </div>
  );
}
