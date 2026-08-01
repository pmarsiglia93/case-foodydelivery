import { useCallback, useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import Box from '@mui/material/Box'
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Divider from '@mui/material/Divider'
import Grid from '@mui/material/Grid'
import IconButton from '@mui/material/IconButton'
import Stack from '@mui/material/Stack'
import Table from '@mui/material/Table'
import TableBody from '@mui/material/TableBody'
import TableCell from '@mui/material/TableCell'
import TableHead from '@mui/material/TableHead'
import TableRow from '@mui/material/TableRow'
import Typography from '@mui/material/Typography'
import ArrowBackIcon from '@mui/icons-material/ArrowBack'
import { extractErrorMessage } from '../api/client'
import { getOrder, updateOrderStatus } from '../api/orders'
import { OrderStatusChip } from '../components/OrderStatusChip'
import { OrderTimeline } from '../components/OrderTimeline'
import { StatusActions } from '../components/StatusActions'
import { ErrorState, LoadingState } from '../components/StateFeedback'
import { statusLabel } from '../constants/orderStatus'
import { useFeedback } from '../hooks/useFeedback'
import { formatCurrency, formatDateTime } from '../utils/format'
import type { Order, OrderStatus } from '../types'

export function OrderDetailPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { showMessage } = useFeedback()
  const [order, setOrder] = useState<Order | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [updating, setUpdating] = useState(false)

  const fetchOrder = useCallback(async () => {
    if (!id) {
      return
    }
    setLoading(true)
    setError(null)
    try {
      setOrder(await getOrder(Number(id)))
    } catch (err) {
      setError(extractErrorMessage(err, 'Nao foi possivel carregar o pedido'))
    } finally {
      setLoading(false)
    }
  }, [id])

  useEffect(() => {
    void fetchOrder()
  }, [fetchOrder])

  const handleChangeStatus = async (status: OrderStatus) => {
    if (!order) {
      return
    }
    setUpdating(true)
    try {
      const updated = await updateOrderStatus(order.id, status)
      setOrder(updated)
      showMessage(`Pedido #${order.id} agora esta em ${statusLabel(updated.status)}`)
    } catch (err) {
      showMessage(extractErrorMessage(err, 'Nao foi possivel mudar o status'), 'error')
    } finally {
      setUpdating(false)
    }
  }

  if (loading) {
    return <LoadingState label="Carregando pedido..." />
  }

  if (error || !order) {
    return <ErrorState message={error ?? 'Pedido nao encontrado'} onRetry={fetchOrder} />
  }

  const address = order.deliveryAddress

  return (
    <Box>
      <Stack direction="row" spacing={2} alignItems="center" sx={{ mb: 3 }}>
        <IconButton onClick={() => navigate('/orders')} aria-label="Voltar">
          <ArrowBackIcon />
        </IconButton>
        <Box sx={{ flexGrow: 1 }}>
          <Typography variant="h5" component="h1">
            Pedido #{order.id}
          </Typography>
          <Typography color="text.secondary" variant="body2">
            Criado por {order.createdBy} em {formatDateTime(order.createdAt)}
          </Typography>
        </Box>
        <OrderStatusChip status={order.status} size="medium" />
      </Stack>

      <Grid container spacing={3}>
        <Grid item xs={12} md={7}>
          <Stack spacing={3}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Cliente e entrega
                </Typography>
                <Stack spacing={0.5}>
                  <Typography>{order.customerName}</Typography>
                  <Typography color="text.secondary" variant="body2">
                    {order.customerPhone}
                  </Typography>
                  <Typography color="text.secondary" variant="body2">
                    {address.street}, {address.number}
                    {address.complement ? ` - ${address.complement}` : ''}
                  </Typography>
                  <Typography color="text.secondary" variant="body2">
                    {address.district} - {address.city}/{address.state} - CEP {address.zipCode}
                  </Typography>
                </Stack>
              </CardContent>
            </Card>

            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Itens
                </Typography>
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell>Item</TableCell>
                      <TableCell align="right">Qtd</TableCell>
                      <TableCell align="right">Unitario</TableCell>
                      <TableCell align="right">Subtotal</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {order.items.map((item) => (
                      <TableRow key={item.id}>
                        <TableCell>{item.name}</TableCell>
                        <TableCell align="right">{item.quantity}</TableCell>
                        <TableCell align="right">{formatCurrency(item.unitPrice)}</TableCell>
                        <TableCell align="right">{formatCurrency(item.subtotal)}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
                <Divider sx={{ my: 2 }} />
                <Stack direction="row" justifyContent="space-between" alignItems="baseline">
                  <Typography variant="subtitle1">Total</Typography>
                  <Typography variant="h6" color="primary">
                    {formatCurrency(order.totalAmount)}
                  </Typography>
                </Stack>
              </CardContent>
            </Card>

            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Mudar status
                </Typography>
                {order.allowedTransitions.length > 0 ? (
                  <StatusActions
                    allowedTransitions={order.allowedTransitions}
                    onChange={handleChangeStatus}
                    disabled={updating}
                    size="medium"
                  />
                ) : (
                  <Typography color="text.secondary" variant="body2">
                    O pedido esta em {statusLabel(order.status)}, um status final, e nao muda mais.
                  </Typography>
                )}
              </CardContent>
            </Card>
          </Stack>
        </Grid>

        <Grid item xs={12} md={5}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Rastreamento
              </Typography>
              <OrderTimeline history={order.statusHistory} />
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  )
}
