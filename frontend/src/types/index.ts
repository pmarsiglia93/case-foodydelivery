export type OrderStatus =
  | 'RECEBIDO'
  | 'EM_PREPARO'
  | 'SAIU_PARA_ENTREGA'
  | 'ENTREGUE'
  | 'CANCELADO'

export interface User {
  id: number
  name: string
  email: string
}

export interface AuthResponse {
  token: string
  expiresIn: number
  user: User
}

export interface DeliveryAddress {
  street: string
  number: string
  complement: string | null
  district: string
  city: string
  state: string
  zipCode: string
}

export interface OrderItem {
  id: number
  name: string
  quantity: number
  unitPrice: number
  subtotal: number
}

export interface OrderStatusHistoryEntry {
  id: number
  fromStatus: OrderStatus | null
  toStatus: OrderStatus
  changedAt: string
  changedBy: string | null
}

export interface OrderSummary {
  id: number
  customerName: string
  status: OrderStatus
  allowedTransitions: OrderStatus[]
  totalAmount: number
  itemCount: number
  city: string
  createdAt: string
  updatedAt: string
}

export interface Order {
  id: number
  customerName: string
  customerPhone: string
  deliveryAddress: DeliveryAddress
  status: OrderStatus
  allowedTransitions: OrderStatus[]
  totalAmount: number
  items: OrderItem[]
  statusHistory: OrderStatusHistoryEntry[]
  createdBy: string
  createdAt: string
  updatedAt: string
}

export interface CreateOrderPayload {
  customerName: string
  customerPhone: string
  deliveryAddress: Omit<DeliveryAddress, 'complement'> & { complement?: string }
  items: Array<{ name: string; quantity: number; unitPrice: number }>
}

export interface ApiErrorResponse {
  timestamp: string
  status: number
  error: string
  message: string
  path: string
  fields?: Array<{ field: string; message: string }>
}
