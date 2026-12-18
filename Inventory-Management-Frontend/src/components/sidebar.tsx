"use client";

import Image from "next/image";
import Link from "next/link";
import {
  LogOut,
  LayoutDashboard,
  Package,
  ShoppingCart,
  Users,
  History,
  Truck,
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
  { name: "Overview", href: "/dashboard", icon: LayoutDashboard },
  { name: "Inventory", href: "/products", icon: Package },
  { name: "Orders", href: "/orders", icon: ShoppingCart },
  { name: "Suppliers", href: "/supplier", icon: Truck },
  { name: "Activity", href: "/product-history", icon: History },
];

const adminOnlyNavigation = [{ name: "Team", href: "/user", icon: Users }];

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
    <div className="flex flex-col h-full bg-white text-zinc-700 border-r border-zinc-200 select-none">
      {/* Brand Logo */}
      <Link
        href="/dashboard"
        onClick={onNavigate}
        className="flex items-center h-14 px-4 border-b border-zinc-200/80"
      >
        <Image
          src="/img/Logo_remove.png"
          alt="WareLink"
          width={200}
          height={60}
          className="w-40 h-auto object-contain"
          priority
        />
      </Link>

      {/* Navigation */}
      <div className="flex-1 overflow-y-auto px-2.5 py-4 space-y-5">
        <div>
          <p className="px-2.5 mb-1.5 text-[11px] font-medium uppercase tracking-wider text-zinc-400">
            Operations
          </p>
          <nav className="space-y-0.5">
            {navigation.map((item) => {
              const Icon = item.icon;
              const active = isActive(item.href);
              return (
                <Link
                  key={item.name}
                  href={item.href}
                  onClick={onNavigate}
                  className={`flex items-center gap-2.5 px-2.5 py-2 text-[13px] rounded-md transition-colors ${
                    active
                      ? "bg-[#eef5fa] text-[#235a85] font-semibold"
                      : "text-zinc-600 hover:text-zinc-950 hover:bg-zinc-100"
                  }`}
                >
                  <Icon
                    className={`h-4 w-4 ${
                      active ? "text-[#337bb3]" : "text-zinc-400"
                    }`}
                  />
                  <span>{item.name}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        {(() => {
          let adminSection: ReactNode = null;
          if (userRole === "admin") {
            adminSection = (
              <div>
                <p className="px-2.5 mb-1.5 text-[11px] font-medium uppercase tracking-wider text-zinc-400">
                  Settings
                </p>
                <nav className="space-y-0.5">
                  {adminOnlyNavigation.map((item) => {
                    const Icon = item.icon;
                    const active = isActive(item.href);
                    return (
                      <Link
                        key={item.name}
                        href={item.href}
                        onClick={onNavigate}
                        className={`flex items-center gap-2.5 px-2.5 py-2 text-[13px] rounded-md transition-colors ${
                          active
                            ? "bg-[#eef5fa] text-[#235a85] font-semibold"
                            : "text-zinc-600 hover:text-zinc-950 hover:bg-zinc-100"
                        }`}
                      >
                        <Icon
                          className={`h-4 w-4 ${
                            active ? "text-[#337bb3]" : "text-zinc-400"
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
            adminSection = <div className="h-8" aria-hidden />;
          }
          return adminSection;
        })()}
      </div>

      {/* Sign out */}
      <div className="flex-shrink-0 p-2.5 border-t border-zinc-200/80">
        <button
          onClick={onLogout}
          className="flex items-center gap-2.5 px-2.5 py-2 text-[13px] text-zinc-600 hover:text-red-600 hover:bg-red-50 rounded-md w-full transition-colors cursor-pointer"
        >
          <LogOut className="h-4 w-4 text-zinc-400" />
          <span>Log out</span>
        </button>
      </div>
    </div>
  );
}
