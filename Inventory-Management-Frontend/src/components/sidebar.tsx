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
  Truck
} from "lucide-react";
import { useEffect, useState, useLayoutEffect, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { getMe } from "@/api/user/user";

type SidebarProps = Readonly<{
  currentPage?: string;
  onLogout?: () => void;
}>;

let roleCache: string | null = null;

const navigation = [
  { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { name: "Inventory", href: "/products", icon: Package },
  { name: "Orders", href: "/orders", icon: ShoppingCart },
  { name: "Suppliers", href: "/supplier", icon: Truck },
  { name: "History", href: "/product-history/", icon: History },
];

const adminOnlyNavigation = [{ name: "User", href: "/user", icon: Users }];

export default function Sidebar({ onLogout, currentPage }: SidebarProps) {
  const pathname = usePathname();
  const route = pathname;
   const isActive = (href: string) => {
    if (!route) return false;
    
    const normalizedRoute = route.endsWith('/') && route !== '/' 
      ? route.slice(0, -1) 
      : route;
    const normalizedHref = href.endsWith('/') && href !== '/' 
      ? href.slice(0, -1) 
      : href;
    
    return normalizedRoute === normalizedHref || 
           normalizedRoute.startsWith(normalizedHref + '/');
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
      } catch {
      }
    })();

    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="flex flex-col h-full bg-white border-r border-gray-200">
      {/* Logo */}
      <div className="flex items-center justify-center h-16 px-4 bg-white border-b border-gray-200">
        <Image
          src="/img/Logo_remove.png"
          alt="Logo"
          width={200}
          height={52}
          className="w-32 h-auto"
          priority
        />
      </div>

      {/* User Panel */}
      <div className="px-4 py-3">
        <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">
          User Panel
        </p>
      </div>

      {/* Navigation Links */}
      <div className="flex-1 px-2 space-y-1">
        {navigation.map((item) => {
          const Icon = item.icon;
          const active = isActive(item.href);
          return (
            <Link
              key={item.name}
              href={item.href}
              className={`sidebar-item ${
                active
                  ? "bg-blue-600 text-white"
                  : "text-gray-700 hover:bg-gray-100"
              } group flex items-center px-3 py-2 text-sm font-medium rounded-md`}
            >
              <Icon
                className={`${
                  active ? "text-white" : "text-gray-500"
                } mr-3 h-5 w-5`}
              />
              {item.name}
            </Link>
          );
        })}

        {/* แสดงเฉพาะ admin */}
        {(() => {
          let adminSection: ReactNode = null;
          if (userRole === "admin") {
            adminSection = adminOnlyNavigation.map((item) => {
              const Icon = item.icon;
              const active = isActive(item.href);
              return (
                <Link
                  key={item.name}
                  href={item.href}
                  className={`sidebar-item ${
                    active
                      ? "bg-blue-600 text-white"
                      : "text-gray-700 hover:bg-gray-100"
                  } group flex items-center px-3 py-2 text-sm font-medium rounded-md`}
                >
                  <Icon
                    className={`${
                      active ? "text-white" : "text-gray-500"
                    } mr-3 h-5 w-5`}
                  />
                  {item.name}
                </Link>
              );
            });
          } else if (userRole === null) {
            adminSection = (
              <div className="h-9 rounded-md bg-transparent" aria-hidden />
            );
          }
          return adminSection;
        })()}
      </div>

      {/* Log Out Button */}
      <div className="flex-shrink-0 px-2 py-4 border-t border-gray-200">
        <button
          onClick={onLogout}
          className="sidebar-item group flex items-center px-3 py-2 text-sm font-medium text-gray-700 rounded-md hover:bg-gray-100 w-full"
        >
          <LogOut className="text-gray-500 mr-3 h-5 w-5" />
          Log Out
        </button>
      </div>
    </div>
  );
}
