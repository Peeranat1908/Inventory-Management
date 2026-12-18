"use client";

import { useState, type ReactNode } from "react";
import { Menu, X } from "lucide-react";
import Sidebar from "@/components/sidebar";
import WelcomeUser from "@/components/welcome";

type AppShellProps = Readonly<{
  title: string;
  subtitle?: string;
  icon?: ReactNode;
  currentPage?: string;
  actions?: ReactNode;
  children: ReactNode;
  ariaBusy?: boolean;
}>;

export default function AppShell({
  title,
  subtitle,
  icon,
  currentPage,
  actions,
  children,
  ariaBusy,
}: AppShellProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    localStorage.removeItem("username");
    localStorage.removeItem("role");
    window.location.href = "/";
  };

  return (
    <div className="h-screen flex overflow-hidden bg-slate-50">
      {/* Mobile Sidebar Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 flex z-50 md:hidden">
          <button
            type="button"
            aria-label="Close sidebar overlay"
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs"
            onClick={() => setSidebarOpen(false)}
          />
          <div className="relative flex-1 flex flex-col max-w-64 w-full">
            <div className="absolute top-3 right-0 -mr-12">
              <button
                type="button"
                aria-label="Close navigation"
                className="flex items-center justify-center h-9 w-9 rounded-full bg-slate-900/80 text-white hover:bg-slate-800 transition-colors"
                onClick={() => setSidebarOpen(false)}
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <Sidebar
              currentPage={currentPage}
              onLogout={handleLogout}
              onNavigate={() => setSidebarOpen(false)}
            />
          </div>
        </div>
      )}

      {/* Desktop Sidebar */}
      <aside className="hidden md:flex md:flex-shrink-0">
        <div className="flex flex-col w-64">
          <Sidebar currentPage={currentPage} onLogout={handleLogout} />
        </div>
      </aside>

      {/* Main Column */}
      <div className="flex flex-col w-0 flex-1 overflow-hidden">
        {/* Sticky Glass Header */}
        <header className="relative z-10 flex-shrink-0 flex h-16 bg-white/85 backdrop-blur-md border-b border-slate-200/80">
          <button
            type="button"
            aria-label="Open navigation"
            className="px-4 border-r border-slate-200/80 text-slate-500 hover:text-slate-900 hover:bg-slate-50 md:hidden transition-colors"
            onClick={() => setSidebarOpen(true)}
          >
            <Menu className="h-5 w-5" />
          </button>

          <div className="flex-1 px-4 sm:px-6 flex justify-between items-center gap-4">
            <div className="flex items-center gap-3 min-w-0">
              {icon && (
                <div className="hidden sm:flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 border border-indigo-100 flex-shrink-0">
                  {icon}
                </div>
              )}
              <div className="min-w-0">
                <h1 className="text-base sm:text-lg font-semibold text-slate-900 truncate">
                  {title}
                </h1>
                {subtitle && (
                  <p className="text-xs text-slate-500 truncate hidden sm:block">
                    {subtitle}
                  </p>
                )}
              </div>
            </div>

            <div className="flex items-center gap-3 flex-shrink-0">
              {actions}
              <WelcomeUser />
            </div>
          </div>
        </header>

        {/* Scrollable Content */}
        <main
          className="flex-1 relative overflow-y-auto focus:outline-none"
          aria-busy={ariaBusy}
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
