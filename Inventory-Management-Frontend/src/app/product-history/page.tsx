"use client";

import { useEffect, useState } from "react";
import Sidebar from "@/components/sidebar";
import { Menu, X, Clock, History } from "lucide-react";
import {
  getProductHistory,
  type HistoryEvent,
} from "@/api/product-history/history";
import WelcomeUser from "@/components/welcome";
export default function ProductHistoryPage() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [events, setEvents] = useState<HistoryEvent[]>([]);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      window.location.href = "/";
      return;
    }
    loadHistory();
  }, []);

  async function loadHistory() {
    try {
      const data = await getProductHistory();
      setEvents(data);
    } catch (e) {
      console.error("Failed to load history", e);
      setEvents([]);
    }
  }

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    localStorage.removeItem("username");
    window.location.href = "/";
  };

  return (
    <div className="h-screen flex overflow-hidden bg-gray-100">
      {/* Mobile Sidebar */}
      {sidebarOpen && (
        <div className="fixed inset-0 flex z-40 md:hidden">
          <button
            type="button"
            aria-label="Close sidebar overlay"
            className="fixed inset-0 bg-gray-600 bg-opacity-75"
            onClick={() => setSidebarOpen(false)}
          />
          <div className="relative flex-1 flex flex-col max-w-xs w-full bg-white">
            <div className="absolute top-0 right-0 -mr-12 pt-2">
              <button
                type="button"
                className="ml-1 flex items-center justify-center h-10 w-10 rounded-full focus:outline-none"
                onClick={() => setSidebarOpen(false)}
              >
                <X className="h-6 w-6 text-white" />
              </button>
            </div>
            <Sidebar currentPage="/dashboard/history" onLogout={handleLogout} />
          </div>
        </div>
      )}

      {/* Desktop Sidebar */}
      <div className="hidden md:flex md:flex-shrink-0">
        <div className="flex flex-col w-64">
          <Sidebar currentPage="/dashboard/history" onLogout={handleLogout} />
        </div>
      </div>

      {/* Main */}
      <div className="flex-1 relative overflow-y-auto focus:outline-none">
        <div className="relative z-10 flex-shrink-0 flex h-16 bg-white shadow">
          <button
            type="button"
            className="px-4 border-r border-gray-200 text-gray-500 md:hidden"
            onClick={() => setSidebarOpen(true)}
          >
            <Menu className="h-6 w-6" />
          </button>
          <div className="flex-1 px-4 flex justify-between items-center">
            <h1 className="text-2xl font-semibold text-gray-900 flex items-center">
              <History className="h-8 w-8 mr-3 text-indigo-600 " />
              Product History
            </h1>
            <div className="ml-4 flex items-center md:ml-6 space-x-4">
              <WelcomeUser />
            </div>
          </div>
        </div>

        <main className="p-6 bg-gray-50">
          <div className="bg-white rounded-xl border shadow-sm">
            <div className="p-4 border-b">
              <h2 className="text-lg font-bold text-gray-900">Activity</h2>
              <p className="text-sm text-gray-600">
                Check your Products Activities Here
              </p>
            </div>
            <div className="divide-y">
              {events.length === 0 ? (
                <div className="p-6 text-gray-600">No history</div>
              ) : (
                events.map((ev) => {
                  // Replace nested ternaries with explicit variables
                  let dotColor: string;
                  if (ev.delta > 0) {
                    dotColor = "bg-green-500";
                  } else if (ev.delta < 0) {
                    dotColor = "bg-red-500";
                  } else {
                    dotColor = "bg-gray-400";
                  }

                  let actionLabel: string;
                  if (ev.action === "created") {
                    actionLabel = "Created";
                  } else if (ev.action === "updated") {
                    actionLabel = "Updated";
                  } else {
                    actionLabel = "Deleted";
                  }

                  let deltaTextColor: string;
                  if (ev.delta > 0) {
                    deltaTextColor = "text-green-600";
                  } else if (ev.delta < 0) {
                    deltaTextColor = "text-red-600";
                  } else {
                    deltaTextColor = "text-gray-700";
                  }

                  const stableKey = `${ev.product_id}-${ev.timestamp}-${ev.action}-${ev.delta}`;

                  return (
                    <div
                      key={stableKey}
                      className="p-4 flex items-center justify-between"
                    >
                      <div className="flex items-center gap-3">
                        <div>
                          <div className="flex items-center gap-2 text-gray-900">
                            <span
                              className={`inline-block w-2 h-2 rounded-full ${dotColor}`}
                            />
                            <span className="font-semibold">{actionLabel}</span>
                            <span className="font-medium"> — {ev.name}</span>
                          </div>

                          {/* Second line: product id */}
                          <div className="font-thin text-gray-600 break-all text-sm">
                            Product ID: {ev.product_id}
                          </div>
                          <div className="text-gray-600 text-sm flex items-center gap-3">
                            <span className="flex items-center gap-1">
                              <Clock className="w-4 h-4" />
                              {new Date(ev.timestamp).toLocaleString()}
                            </span>
                            <span className={`font-bold ${deltaTextColor}`}>
                              {ev.delta > 0 ? `+${ev.delta}` : ev.delta}
                            </span>
                            <span className="text-gray-600">
                              ({ev.quantity_before} → {ev.quantity_after})
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
