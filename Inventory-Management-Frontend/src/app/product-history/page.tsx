"use client";

import { useEffect, useState } from "react";
import { Clock, History, ArrowRight } from "lucide-react";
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
      title="Product History"
      subtitle="Complete audit trail of stock additions, adjustments, and removals"
      icon={<History className="h-5 w-5" />}
      currentPage="/product-history"
      ariaBusy={loading}
    >
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden">
        <div className="px-6 py-5 border-b border-slate-100 flex items-center justify-between">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              Activity Feed
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              {events.length} recorded inventory events
            </p>
          </div>
        </div>

        {loading ? (
          <div className="p-6 space-y-4 animate-pulse">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-16 bg-slate-100 rounded-xl" />
            ))}
          </div>
        ) : events.length === 0 ? (
          <div className="py-16 px-6 text-center">
            <div className="h-12 w-12 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto mb-3">
              <History className="h-6 w-6" />
            </div>
            <h3 className="text-sm font-semibold text-slate-900">
              No activity recorded yet
            </h3>
            <p className="text-xs text-slate-500 mt-1">
              Product creations and stock changes will appear here automatically.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {events.map((ev) => {
              let actionLabel: string;
              let actionBadge: string;
              if (ev.action === "created") {
                actionLabel = "Created";
                actionBadge =
                  "bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-200";
              } else if (ev.action === "updated") {
                actionLabel = "Updated";
                actionBadge =
                  "bg-sky-50 text-sky-700 ring-1 ring-inset ring-sky-200";
              } else {
                actionLabel = "Deleted";
                actionBadge =
                  "bg-rose-50 text-rose-700 ring-1 ring-inset ring-rose-200";
              }

              let deltaBadge: string;
              if (ev.delta > 0) {
                deltaBadge = "bg-emerald-50 text-emerald-700";
              } else if (ev.delta < 0) {
                deltaBadge = "bg-rose-50 text-rose-700";
              } else {
                deltaBadge = "bg-slate-100 text-slate-600";
              }

              const stableKey = `${ev.product_id}-${ev.timestamp}-${ev.action}-${ev.delta}`;

              return (
                <div
                  key={stableKey}
                  className="px-6 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 hover:bg-slate-50/70 transition-colors"
                >
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${actionBadge}`}
                      >
                        {actionLabel}
                      </span>
                      <span className="text-sm font-semibold text-slate-900 truncate">
                        {ev.name}
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
                      <span className="font-mono-num">
                        ID: {ev.product_id.slice(0, 8)}...
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5 text-slate-400" />
                        {new Date(ev.timestamp).toLocaleString()}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 flex-shrink-0">
                    <div className="inline-flex items-center gap-1.5 text-xs text-slate-600 bg-slate-100 px-2.5 py-1 rounded-lg font-mono-num">
                      <span>{ev.quantity_before}</span>
                      <ArrowRight className="h-3 w-3 text-slate-400" />
                      <span className="font-semibold text-slate-900">
                        {ev.quantity_after}
                      </span>
                    </div>
                    <span
                      className={`inline-flex items-center justify-center min-w-[3.25rem] px-2.5 py-1 rounded-lg text-xs font-bold font-mono-num ${deltaBadge}`}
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
