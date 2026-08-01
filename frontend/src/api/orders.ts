import { api } from './client'
import type { CreateOrderPayload, Order, OrderStatus, OrderSummary } from '../types'

export async function listOrders(status?: OrderStatus): Promise<OrderSummary[]> {
  const { data } = await api.get<OrderSummary[]>('/api/orders', {
    params: status ? { status } : undefined,
  })
  return data
}

export async function getOrder(id: number): Promise<Order> {
  const { data } = await api.get<Order>(`/api/orders/${id}`)
  return data
}

export async function createOrder(payload: CreateOrderPayload): Promise<Order> {
  const { data } = await api.post<Order>('/api/orders', payload)
  return data
}

export async function updateOrderStatus(id: number, status: OrderStatus): Promise<Order> {
  const { data } = await api.patch<Order>(`/api/orders/${id}/status`, { status })
  return data
}
