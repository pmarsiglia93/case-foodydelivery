import type { OrderStatus } from '../types'

type StatusColor = 'default' | 'warning' | 'info' | 'success' | 'error'

interface StatusMeta {
  label: string
  color: StatusColor
}

export const ORDER_STATUS_META: Record<OrderStatus, StatusMeta> = {
  RECEBIDO: { label: 'Recebido', color: 'default' },
  EM_PREPARO: { label: 'Em preparo', color: 'warning' },
  SAIU_PARA_ENTREGA: { label: 'Saiu para entrega', color: 'info' },
  ENTREGUE: { label: 'Entregue', color: 'success' },
  CANCELADO: { label: 'Cancelado', color: 'error' },
}

export const ORDER_STATUSES = Object.keys(ORDER_STATUS_META) as OrderStatus[]

export function statusLabel(status: OrderStatus): string {
  return ORDER_STATUS_META[status].label
}
