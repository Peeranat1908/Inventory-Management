"use client";

import Logo from "@/components/logo";
import { useState } from "react";
import { useRouter } from "next/navigation";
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
      router.push("/suggestion");
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Login failed";
      setError(message);
      console.error("Login error:", err);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex flex-col md:flex-row">
      {/* Left Column */}
      <div className="md:w-1/2 w-full flex flex-col justify-center items-center bg-[#1389D8] py-8 px-4">
        <div className="flex flex-col md:flex-row justify-center items-center w-full mb-8">
          <h1 className="text-4xl md:text-3xl font-bold mb-4 text-white text-center md:text-left">
            Manage Your Stock Easier.
          </h1>
          <div className="bg-[#1389D8] w-32 h-12 md:w-40 md:h-20"></div>
        </div>
      </div>
      {/* Right Column */}
      <div className="md:w-1/2 w-full flex flex-col justify-center items-center bg-white py-8 px-4">
        <div className="flex flex-col justify-center items-center w-full h-full">
          <Logo />
          <h2 className="text-xl md:text-2xl font-bold text-gray-700 mb-6 text-center">
            Login your account
          </h2>

          {error && <p className="text-red-600 text-sm mb-2">{error}</p>}

          <form
            onSubmit={onSubmit}
            className="w-full flex flex-col gap-4 max-w-sm"
          >
            <div className="flex flex-col gap-1">
              <label className="text-gray-800 font-light" htmlFor="email">
                Email
              </label>
              <input
                id="email"
                type="text"
                placeholder="Email or Phone number"
                className="rounded px-3 py-2 w-full text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-400 transition bg-gray-200"
                autoComplete="username"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-gray-800 font-light" htmlFor="password">
                Password
              </label>
              <input
                id="password"
                type="password"
                placeholder="Password"
                className="rounded px-3 py-2 w-full text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-400 transition bg-gray-200"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="bg-blue-500 text-white rounded px-4 py-2 mt-2 hover:bg-blue-600 transition"
            >
              {loading ? "Logging in..." : "Login"}
            </button>
            <button
              type="button"
              disabled={loading}
              onClick={() => {
                setEmail("admin@example.com");
                setPassword("adminpassword");
              }}
              className="border border-blue-500 text-blue-600 rounded px-4 py-2 text-sm hover:bg-blue-50 transition"
            >
              Fill Demo Admin Credentials
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
