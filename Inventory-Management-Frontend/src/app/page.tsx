"use client";

import Image from "next/image";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Eye, EyeOff } from "lucide-react";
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

  return (
    <div className="min-h-screen bg-[#fafafa] flex flex-col justify-center items-center px-4 py-12">
      <div className="w-full max-w-[390px]">
        {/* Brand Logo */}
        <div className="flex justify-center mb-5">
          <Image
            src="/img/Logo_remove.png"
            alt="WareLink"
            width={340}
            height={110}
            className="w-64 sm:w-72 h-auto object-contain"
            priority
          />
        </div>

        {/* Form Card */}
        <div className="bg-white rounded-lg border border-zinc-200 p-6 sm:p-7 shadow-[0_1px_3px_rgba(0,0,0,0.04)]">
          <div className="mb-6">
            <h1 className="text-lg font-semibold text-zinc-950 tracking-tight">
              Sign in to WareLink
            </h1>
            <p className="text-[13px] text-zinc-500 mt-1">
              Enter your credentials to access inventory operations.
            </p>
          </div>

          {error && (
            <div className="mb-4 rounded-md bg-red-50 border border-red-200 px-3 py-2 text-xs text-red-700">
              {error}
            </div>
          )}

          <form onSubmit={onSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="email"
                className="block text-xs font-medium text-zinc-700 mb-1.5"
              >
                Email
              </label>
              <input
                id="email"
                type="text"
                placeholder="admin@example.com"
                className="w-full px-3 py-2 text-sm bg-white border border-zinc-300 rounded-md text-zinc-950 placeholder:text-zinc-400 focus:outline-none focus:border-[#337bb3] focus:ring-2 focus:ring-[#337bb3]/15 transition"
                autoComplete="username"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div>
              <label
                htmlFor="password"
                className="block text-xs font-medium text-zinc-700 mb-1.5"
              >
                Password
              </label>
              <div className="relative">
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your password"
                  className="w-full px-3 pr-9 py-2 text-sm bg-white border border-zinc-300 rounded-md text-zinc-950 placeholder:text-zinc-400 focus:outline-none focus:border-[#337bb3] focus:ring-2 focus:ring-[#337bb3]/15 transition"
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-700 cursor-pointer"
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
              className="w-full bg-[#337bb3] hover:bg-[#296594] disabled:opacity-50 text-white text-sm font-medium rounded-md px-4 py-2 transition-colors cursor-pointer"
            >
              {loading ? "Signing in..." : "Sign in"}
            </button>
          </form>

          <div className="mt-5 pt-4 border-t border-zinc-100 flex items-center justify-between text-xs text-zinc-500">
            <span className="font-mono-num">admin@example.com</span>
            <button
              type="button"
              disabled={loading}
              onClick={() => {
                setEmail("admin@example.com");
                setPassword("adminpassword");
                setError(null);
              }}
              className="font-medium text-[#337bb3] hover:text-[#296594] hover:underline cursor-pointer"
            >
              Use demo account
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
