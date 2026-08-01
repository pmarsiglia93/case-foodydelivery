import Chip, { type ChipProps } from '@mui/material/Chip'
import { ORDER_STATUS_META } from '../constants/orderStatus'
import type { OrderStatus } from '../types'

interface OrderStatusChipProps {
  status: OrderStatus
  size?: ChipProps['size']
}

export function OrderStatusChip({ status, size = 'small' }: OrderStatusChipProps) {
  const meta = ORDER_STATUS_META[status]
  return <Chip label={meta.label} color={meta.color} size={size} variant="filled" />
}
