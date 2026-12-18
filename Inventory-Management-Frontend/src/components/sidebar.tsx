"use client";

import Link from "next/link";
import {
  LogOut,
  LayoutDashboard,
  Package,
  ShoppingCart,
  Users,
  History,
  Truck,
  Boxes,
} from "lucide-react";
import { useEffect, useState, useLayoutEffect, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { getMe } from "@/api/user/user";

type SidebarProps = Readonly<{
  currentPage?: string;
  onLogout?: () => void;
  onNavigate?: () => void;
}>;

let roleCache: string | null = null;

const navigation = [
  { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { name: "Inventory", href: "/products", icon: Package },
  { name: "Orders", href: "/orders", icon: ShoppingCart },
  { name: "Suppliers", href: "/supplier", icon: Truck },
  { name: "History", href: "/product-history", icon: History },
];

const adminOnlyNavigation = [{ name: "Users", href: "/user", icon: Users }];

export default function Sidebar({ onLogout, onNavigate }: SidebarProps) {
  const pathname = usePathname();
  const route = pathname;

  const isActive = (href: string) => {
    if (!route) return false;
    const normalizedRoute =
      route.endsWith("/") && route !== "/" ? route.slice(0, -1) : route;
    const normalizedHref =
      href.endsWith("/") && href !== "/" ? href.slice(0, -1) : href;
    return (
      normalizedRoute === normalizedHref ||
      normalizedRoute.startsWith(normalizedHref + "/")
    );
  };

  const [userRole, setUserRole] = useState<string | null>(null);

  useLayoutEffect(() => {
    if (roleCache !== null) {
      setUserRole(roleCache);
      return;
    }
    try {
      const cached = localStorage.getItem("role");
      if (cached) {
        roleCache = cached;
        setUserRole(cached);
      }
    } catch {}
  }, []);

  useEffect(() => {
    let active = true;

    (async () => {
      try {
        const { role } = await getMe();
        if (!active) return;

        const lower = role ? role.toLowerCase() : null;
        const current =
          roleCache ??
          (typeof window !== "undefined" ? localStorage.getItem("role") : null);

        if (lower !== current) {
          roleCache = lower;
          setUserRole(lower);
          if (typeof window !== "undefined") {
            if (lower) localStorage.setItem("role", lower);
            else localStorage.removeItem("role");
          }
        }
      } catch {}
    })();

    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="flex flex-col h-full bg-slate-950 text-slate-300 border-r border-slate-800/80 select-none">
      {/* Brand Header */}
      <div className="flex items-center gap-3 h-16 px-5 border-b border-slate-800/80">
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-sky-500 text-white shadow-md shadow-indigo-500/20">
          <Boxes className="h-5 w-5" />
        </div>
        <div className="flex flex-col">
          <span className="text-base font-bold tracking-tight text-white leading-none">
            WareLink
          </span>
          <span className="text-[11px] font-medium text-slate-400 mt-0.5">
            Inventory Cloud
          </span>
        </div>
      </div>

      {/* Main Navigation */}
      <div className="flex-1 overflow-y-auto px-3 py-5 space-y-6">
        <div>
          <p className="px-3 mb-2 text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
            Workspace
          </p>
          <nav className="space-y-1">
            {navigation.map((item) => {
              const Icon = item.icon;
              const active = isActive(item.href);
              return (
                <Link
                  key={item.name}
                  href={item.href}
                  onClick={onNavigate}
                  className={`sidebar-item group flex items-center gap-3 px-3 py-2.5 text-sm font-medium rounded-xl ${
                    active
                      ? "bg-indigo-600 text-white shadow-sm shadow-indigo-600/30"
                      : "text-slate-400 hover:text-white hover:bg-slate-900"
                  }`}
                >
                  <Icon
                    className={`h-[18px] w-[18px] transition-colors ${
                      active
                        ? "text-white"
                        : "text-slate-500 group-hover:text-slate-300"
                    }`}
                  />
                  <span>{item.name}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Admin Section */}
        {(() => {
          let adminSection: ReactNode = null;
          if (userRole === "admin") {
            adminSection = (
              <div>
                <p className="px-3 mb-2 text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
                  Administration
                </p>
                <nav className="space-y-1">
                  {adminOnlyNavigation.map((item) => {
                    const Icon = item.icon;
                    const active = isActive(item.href);
                    return (
                      <Link
                        key={item.name}
                        href={item.href}
                        onClick={onNavigate}
                        className={`sidebar-item group flex items-center gap-3 px-3 py-2.5 text-sm font-medium rounded-xl ${
                          active
                            ? "bg-indigo-600 text-white shadow-sm shadow-indigo-600/30"
                            : "text-slate-400 hover:text-white hover:bg-slate-900"
                        }`}
                      >
                        <Icon
                          className={`h-[18px] w-[18px] transition-colors ${
                            active
                              ? "text-white"
                              : "text-slate-500 group-hover:text-slate-300"
                          }`}
                        />
                        <span>{item.name}</span>
                      </Link>
                    );
                  })}
                </nav>
              </div>
            );
          } else if (userRole === null) {
            adminSection = (
              <div className="h-9 rounded-xl bg-transparent" aria-hidden />
            );
          }
          return adminSection;
        })()}
      </div>

      {/* Footer / Logout */}
      <div className="flex-shrink-0 p-3 border-t border-slate-800/80">
        <button
          onClick={onLogout}
          className="sidebar-item group flex items-center gap-3 px-3 py-2.5 text-sm font-medium text-slate-400 rounded-xl hover:bg-rose-500/10 hover:text-rose-400 w-full cursor-pointer"
        >
          <LogOut className="h-[18px] w-[18px] text-slate-500 group-hover:text-rose-400 transition-colors" />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  );
}
