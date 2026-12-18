"use client";

import { LogOut } from "lucide-react";
import { useAuth } from "@/app/providers";

export default function WelcomeUser() {
  const { role, loading, logout } = useAuth();
  const isAdmin = role === "admin";

  return (
    <div className="flex items-center gap-3">
      {loading ? (
        <div className="h-6 w-20 rounded bg-zinc-200 animate-pulse" />
      ) : (
        <div className="flex items-center gap-2 text-xs text-zinc-600">
          <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-zinc-900 text-[11px] font-medium text-white">
            {isAdmin ? "A" : "U"}
          </span>
          <span className="hidden sm:inline font-medium text-zinc-800">
            {isAdmin ? "Admin" : "Staff"}
          </span>
        </div>
      )}

      <button
        onClick={logout}
        title="Log out"
        className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium text-zinc-600 hover:text-zinc-950 hover:bg-zinc-100 border border-zinc-200 rounded-md transition-colors cursor-pointer"
      >
        <LogOut className="h-3.5 w-3.5" />
        <span className="hidden sm:inline">Log out</span>
      </button>
    </div>
  );
}
