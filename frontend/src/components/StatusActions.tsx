import Button from '@mui/material/Button'
import Stack from '@mui/material/Stack'
import { ORDER_STATUS_META } from '../constants/orderStatus'
import type { OrderStatus } from '../types'

interface StatusActionsProps {
  allowedTransitions: OrderStatus[]
  onChange: (status: OrderStatus) => void
  disabled?: boolean
  size?: 'small' | 'medium'
}

/**
 * As acoes vem do proprio backend em allowedTransitions, entao a regra de
 * transicao nao fica duplicada aqui.
 */
export function StatusActions({
  allowedTransitions,
  onChange,
  disabled = false,
  size = 'small',
}: StatusActionsProps) {
  if (allowedTransitions.length === 0) {
    return null
  }

  return (
    <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
      {allowedTransitions.map((status) => (
        <Button
          key={status}
          size={size}
          variant={status === 'CANCELADO' ? 'outlined' : 'contained'}
          color={status === 'CANCELADO' ? 'error' : 'primary'}
          disabled={disabled}
          onClick={() => onChange(status)}
        >
          {status === 'CANCELADO' ? 'Cancelar' : `Avancar para ${ORDER_STATUS_META[status].label}`}
        </Button>
      ))}
    </Stack>
  )
}
