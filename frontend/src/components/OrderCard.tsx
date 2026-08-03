import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Card from '@mui/material/Card'
import CardActions from '@mui/material/CardActions'
import CardContent from '@mui/material/CardContent'
import Divider from '@mui/material/Divider'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import LocationOnIcon from '@mui/icons-material/LocationOn'
import ShoppingBagIcon from '@mui/icons-material/ShoppingBag'
import { useNavigate } from 'react-router-dom'
import { formatCurrency, formatDateTime } from '../utils/format'
import type { OrderStatus, OrderSummary } from '../types'
import { OrderStatusChip } from './OrderStatusChip'
import { StatusActions } from './StatusActions'

interface OrderCardProps {
  order: OrderSummary
  onChangeStatus: (order: OrderSummary, status: OrderStatus) => void
  updating: boolean
}

export function OrderCard({ order, onChangeStatus, updating }: OrderCardProps) {
  const navigate = useNavigate()

  return (
    <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <CardContent sx={{ flexGrow: 1, pb: 1.5 }}>
        <Stack direction="row" justifyContent="space-between" alignItems="center" spacing={1}>
          <Typography variant="overline" color="text.secondary" sx={{ lineHeight: 1.5 }}>
            Pedido #{order.id}
          </Typography>
          <OrderStatusChip status={order.status} />
        </Stack>

        <Typography variant="h6" component="h2" noWrap title={order.customerName} sx={{ mt: 0.5 }}>
          {order.customerName}
        </Typography>

        <Stack direction="row" spacing={2} sx={{ mt: 1.5 }} color="text.secondary">
          <Stack direction="row" spacing={0.5} alignItems="center" sx={{ minWidth: 0 }}>
            <LocationOnIcon fontSize="small" />
            <Typography variant="body2" noWrap title={order.city}>
              {order.city}
            </Typography>
          </Stack>
          <Stack direction="row" spacing={0.5} alignItems="center">
            <ShoppingBagIcon fontSize="small" />
            <Typography variant="body2" whiteSpace="nowrap">
              {order.itemCount} {order.itemCount === 1 ? 'item' : 'itens'}
            </Typography>
          </Stack>
        </Stack>

        <Divider sx={{ my: 1.5 }} />

        <Stack direction="row" justifyContent="space-between" alignItems="baseline" spacing={1}>
          <Typography variant="h6" color="primary">
            {formatCurrency(order.totalAmount)}
          </Typography>
          <Typography variant="caption" color="text.secondary" whiteSpace="nowrap">
            {formatDateTime(order.createdAt)}
          </Typography>
        </Stack>
      </CardContent>

      <Divider />

      <CardActions sx={{ px: 2, py: 1.5, gap: 1 }}>
        <Button size="small" onClick={() => navigate(`/orders/${order.id}`)}>
          Ver detalhe
        </Button>
        <Box sx={{ flexGrow: 1 }} />
        <StatusActions
          allowedTransitions={order.allowedTransitions}
          disabled={updating}
          onChange={(status) => onChangeStatus(order, status)}
        />
      </CardActions>
    </Card>
  )
}
