"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Boxes,
  Mail,
  Lock,
  ArrowRight,
  Sparkles,
  ShieldCheck,
  BarChart3,
  Truck,
  Eye,
  EyeOff,
} from "lucide-react";
import { createApiUrl } from "@/api/createApiUrl";

function parseErrorMessage(payload: unknown, status: number): string {
  if (typeof payload === "object" && payload) {
    const maybeError = (payload as Record<string, unknown>).error;
    if (typeof maybeError === "string" && maybeError) {
      return maybeError;
    }
  }
  if (typeof payload === "string" && payload) {
    return payload;
  }
  return `Login failed (${status})`;
}

function extractToken(payload: unknown): string | undefined {
  if (typeof payload !== "object" || !payload) {
    return undefined;
  }

  const p = payload as {
    token?: unknown;
    access_token?: unknown;
    data?: { token?: unknown };
  };

  if (typeof p.token === "string" && p.token) {
    return p.token;
  }
  if (p.data && typeof p.data.token === "string" && p.data.token) {
    return p.data.token;
  }
  if (typeof p.access_token === "string" && p.access_token) {
    return p.access_token;
  }
  return undefined;
}

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const url = createApiUrl("/auth/login");
      const res = await fetch(url, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const contentType = res.headers.get("content-type") || "";
      const payload: unknown = contentType.includes("application/json")
        ? await res.json().catch(() => null)
        : await res.text().catch(() => "");

      if (!res.ok) {
        const msg = parseErrorMessage(payload, res.status);
        throw new Error(msg);
      }

      const token = extractToken(payload);
      if (!token) {
        throw new Error("Missing token in response");
      }

      localStorage.setItem("token", token);
      router.push("/dashboard");
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Login failed";
      setError(message);
      console.error("Login error:", err);
    } finally {
      setLoading(false);
    }
  }

  const fillDemoCredentials = () => {
    setEmail("admin@example.com");
    setPassword("adminpassword");
    setError(null);
  };

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-slate-50">
      {/* Left Hero Panel */}
      <div className="relative lg:w-[52%] w-full overflow-hidden bg-slate-950 text-white flex flex-col justify-between p-8 sm:p-12 lg:p-16">
        {/* Ambient Gradient Orbs */}
        <div
          aria-hidden
          className="pointer-events-none absolute -top-24 -left-24 h-96 w-96 rounded-full bg-indigo-600/25 blur-3xl"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute -bottom-32 -right-20 h-96 w-96 rounded-full bg-sky-500/20 blur-3xl"
        />

        {/* Brand */}
        <div className="relative z-10 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-sky-500 shadow-lg shadow-indigo-500/25">
            <Boxes className="h-5 w-5 text-white" />
          </div>
          <div>
            <span className="text-lg font-bold tracking-tight block leading-none">
              WareLink
            </span>
            <span className="text-xs text-slate-400">
              Inventory Cloud Platform
            </span>
          </div>
        </div>

        {/* Hero Copy */}
        <div className="relative z-10 my-10 lg:my-0 max-w-lg">
          <div className="inline-flex items-center gap-2 rounded-full bg-indigo-500/10 border border-indigo-400/20 px-3 py-1 text-xs font-medium text-indigo-300 mb-6">
            <Sparkles className="h-3.5 w-3.5" />
            Real-time Stock, Orders &amp; Supplier Control
          </div>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight leading-[1.15] text-white">
            Manage your stock with{" "}
            <span className="bg-gradient-to-r from-indigo-400 to-sky-400 bg-clip-text text-transparent">
              clarity and speed.
            </span>
          </h1>
          <p className="mt-5 text-sm sm:text-base text-slate-400 leading-relaxed">
            Track SKU levels in real time, automate low-stock alerts, process
            customer orders, and audit every inventory movement from one unified
            workspace.
          </p>

          {/* Feature Highlights */}
          <div className="mt-8 grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="rounded-2xl bg-white/5 border border-white/10 p-4 backdrop-blur-xs">
              <BarChart3 className="h-5 w-5 text-indigo-400 mb-2" />
              <p className="text-sm font-semibold text-white">Live Analytics</p>
              <p className="text-xs text-slate-400 mt-0.5">
                Stock value &amp; top SKUs
              </p>
            </div>
            <div className="rounded-2xl bg-white/5 border border-white/10 p-4 backdrop-blur-xs">
              <Truck className="h-5 w-5 text-sky-400 mb-2" />
              <p className="text-sm font-semibold text-white">Suppliers</p>
              <p className="text-xs text-slate-400 mt-0.5">
                Vendor directory &amp; links
              </p>
            </div>
            <div className="rounded-2xl bg-white/5 border border-white/10 p-4 backdrop-blur-xs">
              <ShieldCheck className="h-5 w-5 text-emerald-400 mb-2" />
              <p className="text-sm font-semibold text-white">Audit Trail</p>
              <p className="text-xs text-slate-400 mt-0.5">
                Full stock delta history
              </p>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="relative z-10 text-xs text-slate-500">
          Built with Go Fiber, PostgreSQL &amp; Next.js
        </div>
      </div>

      {/* Right Sign-in Panel */}
      <div className="flex-1 flex flex-col justify-center items-center px-6 py-12 sm:px-12">
        <div className="w-full max-w-md">
          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xl shadow-slate-200/50 p-8 sm:p-9">
            <div className="mb-7">
              <h2 className="text-2xl font-bold tracking-tight text-slate-900">
                Welcome back
              </h2>
              <p className="text-sm text-slate-500 mt-1">
                Sign in to access your inventory workspace
              </p>
            </div>

            {error && (
              <div className="mb-5 rounded-xl bg-rose-50 border border-rose-200 px-4 py-3 text-sm text-rose-700">
                {error}
              </div>
            )}

            <form onSubmit={onSubmit} className="space-y-4">
              <div>
                <label
                  htmlFor="email"
                  className="block text-sm font-medium text-slate-700 mb-1.5"
                >
                  Email address
                </label>
                <div className="relative">
                  <Mail className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    id="email"
                    type="text"
                    placeholder="name@company.com"
                    className="w-full pl-10 pr-4 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition"
                    autoComplete="username"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="password"
                  className="block text-sm font-medium text-slate-700 mb-1.5"
                >
                  Password
                </label>
                <div className="relative">
                  <Lock className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="Enter your password"
                    className="w-full pl-10 pr-10 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition"
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors cursor-pointer"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full mt-2 inline-flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white font-medium text-sm rounded-xl px-4 py-2.5 shadow-sm shadow-indigo-600/20 transition cursor-pointer"
              >
                {loading ? (
                  <>
                    <span className="h-4 w-4 rounded-full border-2 border-white/30 border-t-white animate-spin" />
                    Signing in...
                  </>
                ) : (
                  <>
                    Sign in
                    <ArrowRight className="h-4 w-4" />
                  </>
                )}
              </button>
            </form>

            {/* Demo Access Helper */}
            <div className="mt-6 pt-6 border-t border-slate-100">
              <div className="rounded-xl bg-indigo-50/70 border border-indigo-100 p-3.5 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-indigo-950">
                    Exploring the live demo?
                  </p>
                  <p className="text-[11px] text-indigo-700/80 truncate mt-0.5 font-mono-num">
                    admin@example.com / adminpassword
                  </p>
                </div>
                <button
                  type="button"
                  disabled={loading}
                  onClick={fillDemoCredentials}
                  className="flex-shrink-0 text-xs font-semibold text-indigo-700 hover:text-indigo-800 bg-white hover:bg-indigo-50 border border-indigo-200 rounded-lg px-3 py-1.5 shadow-2xs transition cursor-pointer"
                >
                  Fill Demo
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
