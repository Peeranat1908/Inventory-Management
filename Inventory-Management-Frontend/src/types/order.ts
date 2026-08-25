export type OrderStatus = "pending" | "paid" | "shipped" | "completed" | "canceled";

export type Order = {
  id: string
  name: string
  user_name: string
  products: string[] // list of product UUIDs (may be repeated to infer qty)
  total_cost?: number
  status: OrderStatus
  created_at?: string
  updated_at?: string
}

export type CreateOrderPayload = {
  id?: string
  name: string
  user_name: string
  products: string[]
  total_cost?: number
  status?: Order['status']
}

export type UpdateOrderPayload = Partial<{
  name: string
  user_name: string
  products: string[]
  total_cost: number
  status: OrderStatus
}>