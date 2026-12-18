"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Boxes,
  LayoutDashboard,
  Package,
  ShoppingCart,
  Truck,
  History,
  ArrowRight,
  Sparkles,
} from "lucide-react";

const modules = [
  {
    title: "Dashboard",
    description: "Real-time KPIs, low-stock alerts, and supplier insights",
    href: "/dashboard",
    icon: LayoutDashboard,
    color: "bg-indigo-50 text-indigo-600 border-indigo-100",
  },
  {
    title: "Inventory",
    description: "Manage products, stock quantities, categories, and CSV exports",
    href: "/products",
    icon: Package,
    color: "bg-sky-50 text-sky-600 border-sky-100",
  },
  {
    title: "Orders",
    description: "Track purchase & customer orders, statuses, and total values",
    href: "/orders",
    icon: ShoppingCart,
    color: "bg-emerald-50 text-emerald-600 border-emerald-100",
  },
  {
    title: "Suppliers",
    description: "Maintain vendor contacts, addresses, and linked product catalogs",
    href: "/supplier",
    icon: Truck,
    color: "bg-amber-50 text-amber-600 border-amber-100",
  },
  {
    title: "Activity History",
    description: "Audit every stock adjustment, creation, and removal event",
    href: "/product-history",
    icon: History,
    color: "bg-purple-50 text-purple-600 border-purple-100",
  },
];

export default function SuggestionPage() {
  const router = useRouter();

  useEffect(() => {
    const token =
      typeof window !== "undefined" ? localStorage.getItem("token") : null;
    if (!token) {
      router.replace("/");
    }
  }, [router]);

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto w-full">
        {/* Header */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center h-14 w-14 rounded-2xl bg-gradient-to-br from-indigo-500 to-sky-500 text-white shadow-lg shadow-indigo-500/20 mb-4">
            <Boxes className="h-7 w-7" />
          </div>
          <div className="flex justify-center mb-3">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 border border-indigo-100 px-3 py-1 text-xs font-medium text-indigo-700">
              <Sparkles className="h-3.5 w-3.5" />
              Welcome to WareLink
            </span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900">
            Choose where to start
          </h1>
          <p className="mt-2 text-sm sm:text-base text-slate-500 max-w-xl mx-auto">
            Streamline your warehouse operations with real-time stock tracking,
            automated low-stock visibility, and order management.
          </p>
        </div>

        {/* Module Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
          {modules.map((mod) => {
            const Icon = mod.icon;
            return (
              <Link
                key={mod.title}
                href={mod.href}
                className="group bg-white rounded-2xl border border-slate-200/80 p-5 shadow-2xs hover:shadow-md hover:border-indigo-200 transition-all flex flex-col justify-between"
              >
                <div>
                  <div
                    className={`h-11 w-11 rounded-xl border flex items-center justify-center mb-4 ${mod.color}`}
                  >
                    <Icon className="h-5 w-5" />
                  </div>
                  <h2 className="text-base font-semibold text-slate-900 group-hover:text-indigo-600 transition-colors">
                    {mod.title}
                  </h2>
                  <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                    {mod.description}
                  </p>
                </div>
                <div className="mt-4 flex items-center text-xs font-semibold text-indigo-600">
                  Open module
                  <ArrowRight className="h-3.5 w-3.5 ml-1 group-hover:translate-x-1 transition-transform" />
                </div>
              </Link>
            );
          })}
        </div>

        {/* Primary CTA */}
        <div className="flex justify-center">
          <button
            onClick={() => router.push("/dashboard")}
            className="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold px-6 py-3 rounded-xl shadow-sm shadow-indigo-600/20 transition cursor-pointer"
          >
            Go to Dashboard
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
