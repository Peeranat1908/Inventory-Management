"use client";

import { LogOut } from "lucide-react";
import { useAuth } from "@/app/providers";

export default function WelcomeUser() {
  const { role, loading, logout } = useAuth();

  return (
    <div className="ml-4 flex items-center md:ml-6 space-x-4">
      {loading ? (
        <div className="h-5 w-24 rounded bg-gray-200 animate-pulse" />
      ) : (
        <span className="text-gray-700">
          Welcome, {role === "admin" ? "Admin" : "User"}
        </span>
      )}

      <button
        onClick={logout}
        className="flex items-center px-3 py-2 text-sm text-gray-700 hover:text-gray-900 hover:bg-gray-100 rounded-md"
      >
        <LogOut className="h-4 w-4 mr-2" />
        Logout
      </button>
    </div>
  );
}
