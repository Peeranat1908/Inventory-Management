"use client";

import { LogOut, ShieldCheck, User as UserIcon } from "lucide-react";
import { useAuth } from "@/app/providers";

export default function WelcomeUser() {
  const { role, loading, logout } = useAuth();
  const isAdmin = role === "admin";

  return (
    <div className="flex items-center gap-3">
      {loading ? (
        <div className="h-8 w-28 rounded-full bg-slate-200 animate-pulse" />
      ) : (
        <div className="flex items-center gap-2.5 pl-1.5 pr-3 py-1 rounded-full bg-slate-100 border border-slate-200/80">
          <div
            className={`h-7 w-7 rounded-full flex items-center justify-center text-xs font-bold ${
              isAdmin
                ? "bg-indigo-600 text-white"
                : "bg-slate-600 text-white"
            }`}
          >
            {isAdmin ? (
              <ShieldCheck className="h-3.5 w-3.5" />
            ) : (
              <UserIcon className="h-3.5 w-3.5" />
            )}
          </div>
          <div className="hidden sm:flex flex-col leading-tight">
            <span className="text-xs font-semibold text-slate-800">
              {isAdmin ? "Admin" : "Staff User"}
            </span>
            <span className="text-[10px] font-medium text-slate-500 uppercase tracking-wide">
              {isAdmin ? "Administrator" : "Member"}
            </span>
          </div>
        </div>
      )}

      <button
        onClick={logout}
        title="Sign out"
        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-600 hover:text-rose-600 bg-white hover:bg-rose-50 border border-slate-200 hover:border-rose-200 rounded-lg transition-colors cursor-pointer"
      >
        <LogOut className="h-3.5 w-3.5" />
        <span className="hidden sm:inline">Sign Out</span>
      </button>
    </div>
  );
}
