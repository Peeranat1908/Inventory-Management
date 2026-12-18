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
    <div className="h-screen flex overflow-hidden bg-[#fafafa]">
      {/* Mobile Sidebar */}
      {sidebarOpen && (
        <div className="fixed inset-0 flex z-50 md:hidden">
          <button
            type="button"
            aria-label="Close sidebar overlay"
            className="fixed inset-0 bg-black/30"
            onClick={() => setSidebarOpen(false)}
          />
          <div className="relative flex-1 flex flex-col max-w-60 w-full">
            <div className="absolute top-2.5 right-0 -mr-11">
              <button
                type="button"
                aria-label="Close navigation"
                className="flex items-center justify-center h-8 w-8 rounded-md bg-white text-zinc-700 border border-zinc-200 shadow-xs"
                onClick={() => setSidebarOpen(false)}
              >
                <X className="h-4 w-4" />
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
        <div className="flex flex-col w-56">
          <Sidebar currentPage={currentPage} onLogout={handleLogout} />
        </div>
      </aside>

      {/* Main Column */}
      <div className="flex flex-col w-0 flex-1 overflow-hidden">
        {/* Top Bar */}
        <header className="relative z-10 flex-shrink-0 flex h-14 bg-white border-b border-zinc-200">
          <button
            type="button"
            aria-label="Open navigation"
            className="px-3.5 border-r border-zinc-200 text-zinc-500 hover:text-zinc-900 md:hidden"
            onClick={() => setSidebarOpen(true)}
          >
            <Menu className="h-5 w-5" />
          </button>

          <div className="flex-1 px-4 sm:px-6 flex justify-between items-center gap-4">
            <div className="flex items-baseline gap-2.5 min-w-0">
              <h1 className="text-sm font-semibold text-zinc-950 truncate">
                {title}
              </h1>
              {subtitle && (
                <span className="text-xs text-zinc-400 truncate hidden lg:inline">
                  / {subtitle}
                </span>
              )}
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
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
