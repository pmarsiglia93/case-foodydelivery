import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Grid from '@mui/material/Grid'
import MenuItem from '@mui/material/MenuItem'
import Stack from '@mui/material/Stack'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'
import AddIcon from '@mui/icons-material/Add'
import { extractErrorMessage } from '../api/client'
import { updateOrderStatus } from '../api/orders'
import { OrderCard } from '../components/OrderCard'
import { EmptyState, ErrorState, LoadingState } from '../components/StateFeedback'
import { ORDER_STATUSES, statusLabel } from '../constants/orderStatus'
import { useFeedback } from '../hooks/useFeedback'
import { useOrders } from '../hooks/useOrders'
import type { OrderStatus, OrderSummary } from '../types'

const ALL_STATUSES = 'TODOS'

export function OrdersPage() {
  const navigate = useNavigate()
  const { showMessage } = useFeedback()
  const [filter, setFilter] = useState<OrderStatus | typeof ALL_STATUSES>(ALL_STATUSES)
  const { orders, loading, error, refresh, setOrders } = useOrders(
    filter === ALL_STATUSES ? undefined : filter,
  )
  const [updatingId, setUpdatingId] = useState<number | null>(null)

  const handleChangeStatus = async (order: OrderSummary, status: OrderStatus) => {
    setUpdatingId(order.id)
    try {
      const updated = await updateOrderStatus(order.id, status)
      showMessage(`Pedido #${order.id} agora esta em ${statusLabel(updated.status)}`)
      // Com filtro ativo o pedido pode ter saido da selecao, entao recarrega a lista
      if (filter !== ALL_STATUSES) {
        await refresh()
      } else {
        setOrders((current) =>
          current.map((item) =>
            item.id === order.id
              ? {
                  ...item,
                  status: updated.status,
                  allowedTransitions: updated.allowedTransitions,
                  updatedAt: updated.updatedAt,
                }
              : item,
          ),
        )
      }
    } catch (err) {
      showMessage(extractErrorMessage(err, 'Nao foi possivel mudar o status'), 'error')
    } finally {
      setUpdatingId(null)
    }
  }

  return (
    <Box>
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        justifyContent="space-between"
        alignItems={{ xs: 'stretch', sm: 'center' }}
        spacing={2}
        sx={{ mb: 3 }}
      >
        <Box>
          <Typography variant="h5" component="h1">
            Pedidos
          </Typography>
          <Typography color="text.secondary" variant="body2">
            Acompanhe o status de cada entrega
          </Typography>
        </Box>
        <Stack direction="row" spacing={2}>
          <TextField
            select
            size="small"
            label="Status"
            value={filter}
            onChange={(event) => setFilter(event.target.value as OrderStatus | typeof ALL_STATUSES)}
            sx={{ minWidth: 200 }}
          >
            <MenuItem value={ALL_STATUSES}>Todos</MenuItem>
            {ORDER_STATUSES.map((status) => (
              <MenuItem key={status} value={status}>
                {statusLabel(status)}
              </MenuItem>
            ))}
          </TextField>
          <Button variant="contained" startIcon={<AddIcon />} onClick={() => navigate('/orders/new')}>
            Novo pedido
          </Button>
        </Stack>
      </Stack>

      {loading ? <LoadingState label="Carregando pedidos..." /> : null}

      {!loading && error ? <ErrorState message={error} onRetry={refresh} /> : null}

      {!loading && !error && orders.length === 0 ? (
        <EmptyState
          title="Nenhum pedido por aqui"
          description={
            filter === ALL_STATUSES
              ? 'Crie o primeiro pedido para comecar a rastrear as entregas.'
              : `Nenhum pedido com status ${statusLabel(filter)}.`
          }
          action={
            <Button variant="contained" startIcon={<AddIcon />} onClick={() => navigate('/orders/new')}>
              Novo pedido
            </Button>
          }
        />
      ) : null}

      {!loading && !error && orders.length > 0 ? (
        <Grid container spacing={2} alignItems="stretch">
          {orders.map((order) => (
            <Grid item xs={12} sm={6} lg={4} key={order.id}>
              <OrderCard
                order={order}
                updating={updatingId === order.id}
                onChangeStatus={handleChangeStatus}
              />
            </Grid>
          ))}
        </Grid>
      ) : null}
    </Box>
  )
}
