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
      <CardContent sx={{ flexGrow: 1 }}>
        <Stack direction="row" justifyContent="space-between" alignItems="flex-start" spacing={1}>
          <Box>
            <Typography variant="overline" color="text.secondary">
              Pedido #{order.id}
            </Typography>
            <Typography variant="h6" component="h2">
              {order.customerName}
            </Typography>
          </Box>
          <OrderStatusChip status={order.status} />
        </Stack>

        <Stack spacing={0.75} sx={{ mt: 2 }}>
          <Stack direction="row" spacing={1} alignItems="center">
            <LocationOnIcon fontSize="small" color="disabled" />
            <Typography variant="body2" color="text.secondary">
              {order.city}
            </Typography>
          </Stack>
          <Stack direction="row" spacing={1} alignItems="center">
            <ShoppingBagIcon fontSize="small" color="disabled" />
            <Typography variant="body2" color="text.secondary">
              {order.itemCount} {order.itemCount === 1 ? 'item' : 'itens'}
            </Typography>
          </Stack>
        </Stack>

        <Divider sx={{ my: 2 }} />

        <Stack direction="row" justifyContent="space-between" alignItems="baseline">
          <Typography variant="h6" color="primary">
            {formatCurrency(order.totalAmount)}
          </Typography>
          <Typography variant="caption" color="text.secondary">
            Criado em {formatDateTime(order.createdAt)}
          </Typography>
        </Stack>
      </CardContent>

      <CardActions sx={{ px: 2, pb: 2, pt: 0, flexWrap: 'wrap', gap: 1 }}>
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
