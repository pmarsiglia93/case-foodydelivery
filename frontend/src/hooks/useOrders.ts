import { useCallback, useEffect, useState } from 'react'
import { extractErrorMessage } from '../api/client'
import { listOrders } from '../api/orders'
import type { OrderStatus, OrderSummary } from '../types'

export function useOrders(status?: OrderStatus) {
  const [orders, setOrders] = useState<OrderSummary[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchOrders = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      setOrders(await listOrders(status))
    } catch (err) {
      setError(extractErrorMessage(err, 'Nao foi possivel carregar os pedidos'))
    } finally {
      setLoading(false)
    }
  }, [status])

  useEffect(() => {
    void fetchOrders()
  }, [fetchOrders])

  return { orders, loading, error, refresh: fetchOrders, setOrders }
}
