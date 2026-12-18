"use client";

import { useEffect, useState } from "react";
import { ArrowRight } from "lucide-react";
import AppShell from "@/components/app-shell";
import {
  getProductHistory,
  type HistoryEvent,
} from "@/api/product-history/history";

export default function ProductHistoryPage() {
  const [events, setEvents] = useState<HistoryEvent[]>([]);
  const [loading, setLoading] = useState(true);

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
      setLoading(true);
      const data = await getProductHistory();
      setEvents(data);
    } catch (e) {
      console.error("Failed to load history", e);
      setEvents([]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <AppShell
      title="Activity"
      subtitle="Inventory audit log"
      currentPage="/product-history"
      ariaBusy={loading}
    >
      <div className="bg-white rounded-lg border border-zinc-200 overflow-hidden">
        <div className="px-5 py-3.5 border-b border-zinc-200 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-zinc-950">
            Stock changes{" "}
            <span className="text-zinc-400 font-normal font-mono-num ml-1">
              ({events.length})
            </span>
          </h2>
        </div>

        {loading ? (
          <div className="p-5 space-y-3 animate-pulse">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-12 bg-zinc-100 rounded" />
            ))}
          </div>
        ) : events.length === 0 ? (
          <div className="py-14 px-6 text-center">
            <p className="text-sm font-medium text-zinc-900">
              No activity recorded yet
            </p>
            <p className="text-xs text-zinc-500 mt-1">
              Stock updates will appear here automatically.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-zinc-100">
            {events.map((ev) => {
              let actionLabel: string;
              let actionStyle: string;
              if (ev.action === "created") {
                actionLabel = "Created";
                actionStyle =
                  "bg-emerald-50 text-emerald-700 border border-emerald-200/80";
              } else if (ev.action === "updated") {
                actionLabel = "Updated";
                actionStyle =
                  "bg-[#eef5fa] text-[#235a85] border border-[#c5ddf0]";
              } else {
                actionLabel = "Deleted";
                actionStyle =
                  "bg-red-50 text-red-700 border border-red-200/80";
              }

              let deltaColor: string;
              if (ev.delta > 0) {
                deltaColor = "text-emerald-700";
              } else if (ev.delta < 0) {
                deltaColor = "text-red-600";
              } else {
                deltaColor = "text-zinc-500";
              }

              const stableKey = `${ev.product_id}-${ev.timestamp}-${ev.action}-${ev.delta}`;

              return (
                <div
                  key={stableKey}
                  className="px-5 py-3.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 hover:bg-zinc-50/70 transition-colors"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`inline-flex items-center px-2 py-0.5 rounded text-[11px] font-medium ${actionStyle}`}
                      >
                        {actionLabel}
                      </span>
                      <span className="text-sm font-medium text-zinc-950 truncate">
                        {ev.name}
                      </span>
                    </div>
                    <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs text-zinc-500 font-mono-num">
                      <span>{ev.product_id.slice(0, 8)}</span>
                      <span>·</span>
                      <span>{new Date(ev.timestamp).toLocaleString()}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 flex-shrink-0 font-mono-num text-xs">
                    <span className="inline-flex items-center gap-1.5 text-zinc-600">
                      {ev.quantity_before}
                      <ArrowRight className="h-3 w-3 text-zinc-400" />
                      <span className="font-medium text-zinc-900">
                        {ev.quantity_after}
                      </span>
                    </span>
                    <span
                      className={`min-w-[2.75rem] text-right font-semibold ${deltaColor}`}
                    >
                      {ev.delta > 0 ? `+${ev.delta}` : ev.delta}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </AppShell>
  );
}
