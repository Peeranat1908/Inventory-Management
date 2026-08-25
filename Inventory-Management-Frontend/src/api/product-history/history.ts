import { createApiUrl } from '@/api/createApiUrl'

export type HistoryEvent = {
  product_id: string
  name: string
  action: 'created' | 'deleted' | 'updated'
  timestamp: string
  quantity_before: number
  quantity_after: number
  delta: number
}

export async function getProductHistory(): Promise<HistoryEvent[]> {
  const url = createApiUrl('/products/history')
  const headers: Record<string, string> = { 'Content-Type': 'application/json' }
  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('token')
    if (token) headers.Authorization = `Bearer ${token}`
  }
  const res = await fetch(url, { headers, cache: 'no-store' })
  if (!res.ok) throw new Error(`Failed to load history: ${res.status}`)
  return res.json()
}