"use client";

import Image from "next/image";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  LayoutDashboard,
  Package,
  ShoppingCart,
  Truck,
  History,
  ChevronRight,
} from "lucide-react";

const modules = [
  {
    title: "Overview",
    description: "Stock metrics, low-stock alerts, and supplier breakdown",
    href: "/dashboard",
    icon: LayoutDashboard,
  },
  {
    title: "Inventory",
    description: "Product catalog, unit quantities, categories, and CSV export",
    href: "/products",
    icon: Package,
  },
  {
    title: "Orders",
    description: "Purchase and fulfillment orders with status tracking",
    href: "/orders",
    icon: ShoppingCart,
  },
  {
    title: "Suppliers",
    description: "Vendor directory and contact records",
    href: "/supplier",
    icon: Truck,
  },
  {
    title: "Activity",
    description: "Audit log of stock additions, edits, and removals",
    href: "/product-history",
    icon: History,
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
    <div className="min-h-screen bg-[#fafafa] flex flex-col justify-center py-12 px-4">
      <div className="max-w-lg mx-auto w-full">
        <div className="mb-6">
          <Image
            src="/img/Logo_remove.png"
            alt="WareLink"
            width={160}
            height={42}
            className="h-8 w-auto object-contain mb-4"
            priority
          />
          <h1 className="text-xl font-semibold text-zinc-950 tracking-tight">
            Workspace Modules
          </h1>
          <p className="text-sm text-zinc-500 mt-1">
            Select a section below to open your inventory workspace.
          </p>
        </div>

        <div className="bg-white rounded-lg border border-zinc-200 divide-y divide-zinc-100 overflow-hidden">
          {modules.map((mod) => {
            const Icon = mod.icon;
            return (
              <Link
                key={mod.title}
                href={mod.href}
                className="group flex items-center justify-between px-4 py-3.5 hover:bg-zinc-50 transition-colors"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <Icon className="h-4 w-4 text-zinc-400 group-hover:text-[#337bb3] flex-shrink-0 transition-colors" />
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-zinc-900 group-hover:text-[#337bb3] transition-colors">
                      {mod.title}
                    </p>
                    <p className="text-xs text-zinc-500 truncate">
                      {mod.description}
                    </p>
                  </div>
                </div>
                <ChevronRight className="h-4 w-4 text-zinc-300 group-hover:text-zinc-500 flex-shrink-0" />
              </Link>
            );
          })}
        </div>

        <div className="mt-5 flex justify-end">
          <button
            onClick={() => router.push("/dashboard")}
            className="bg-[#337bb3] hover:bg-[#296594] text-white text-sm font-medium px-4 py-2 rounded-md transition-colors cursor-pointer"
          >
            Open Dashboard
          </button>
        </div>
      </div>
    </div>
  );
}
