import { OrderStatus } from "./order";

export const statusStyles: Record<OrderStatus, string> = {
  pending: "bg-zinc-100 text-zinc-700",
  paid: "bg-amber-50 text-amber-800 border border-amber-200/80",
  shipped: "bg-blue-50 text-blue-700 border border-blue-200/80",
  completed: "bg-emerald-50 text-emerald-700 border border-emerald-200/80",
  canceled: "bg-red-50 text-red-700 border border-red-200/80",
};
