import { OrderStatus } from "./order";

export const statusStyles: Record<OrderStatus, string> = {
  pending: "bg-slate-100 text-slate-700 ring-1 ring-inset ring-slate-200",
  paid: "bg-amber-50 text-amber-700 ring-1 ring-inset ring-amber-200",
  shipped: "bg-sky-50 text-sky-700 ring-1 ring-inset ring-sky-200",
  completed: "bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-200",
  canceled: "bg-rose-50 text-rose-700 ring-1 ring-inset ring-rose-200",
};
