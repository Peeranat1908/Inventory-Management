"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { getMe } from "@/api/user/user";
import { usePathname } from "next/navigation";

type Role = "admin" | "user";
type AuthContextType = {
  role: Role;
  loading: boolean;
  logout: () => void;
};

const AuthContext = createContext<AuthContextType | null>(null);

type AuthProviderProps = Readonly<{ children: React.ReactNode }>;

export function AuthProvider({ children }: AuthProviderProps) {
  const [role, setRole] = useState<Role>(() => {
    if (typeof window !== "undefined") {
      const cached = localStorage.getItem("role");
      if (cached === "admin" || cached === "user") return cached;
    }
    return "user";
  });
  const [loading, setLoading] = useState(true);
  const pathname = usePathname();

  useEffect(() => {
    let mounted = true;
    const run = async () => {
      const token =
        typeof window !== "undefined" ? localStorage.getItem("token") : null;

      if (!token) {
        if (mounted) {
          setLoading(false);
          setRole("user");
          localStorage.removeItem("role");
        }
        return;
      }

      if (mounted) setLoading(true);

      try {
        const res = await getMe();
        if (!mounted) return;

        let resolved: Role | null = null;
        if (res?.role === "admin") {
          resolved = "admin";
        } else if (res?.role === "user") {
          resolved = "user";
        }

        if (resolved) {
          setRole(resolved);
          localStorage.setItem("role", resolved);
        }
      } finally {
        if (mounted) setLoading(false);
      }
    };

    run();
    return () => {
      mounted = false;
    };
  }, [pathname]);

  const logout = useMemo(
    () => () => {
      localStorage.removeItem("token");
      localStorage.removeItem("role");
      setRole("user");
      window.location.href = "/";
    },
    []
  );

  const value = useMemo(
    () => ({ role, loading, logout }),
    [role, loading, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within <AuthProvider />");
  return ctx;
}
