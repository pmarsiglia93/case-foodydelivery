import { useState } from 'react'
import ArrowForwardIcon from '@mui/icons-material/ArrowForward'
import Button from '@mui/material/Button'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogContentText from '@mui/material/DialogContentText'
import DialogTitle from '@mui/material/DialogTitle'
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
  // O cancelamento leva a um status final e nao tem volta, entao pede confirmacao
  const [confirmandoCancelamento, setConfirmandoCancelamento] = useState(false)

  if (allowedTransitions.length === 0) {
    return null
  }

  const handleClick = (status: OrderStatus) => {
    if (status === 'CANCELADO') {
      setConfirmandoCancelamento(true)
      return
    }
    onChange(status)
  }

  const confirmarCancelamento = () => {
    setConfirmandoCancelamento(false)
    onChange('CANCELADO')
  }

  return (
    <>
      <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
        {allowedTransitions.map((status) =>
          status === 'CANCELADO' ? (
            <Button
              key={status}
              size={size}
              variant="outlined"
              color="error"
              disabled={disabled}
              onClick={() => handleClick(status)}
            >
              Cancelar
            </Button>
          ) : (
            <Button
              key={status}
              size={size}
              variant="contained"
              color="primary"
              disabled={disabled}
              endIcon={<ArrowForwardIcon />}
              onClick={() => handleClick(status)}
              title={`Avancar para ${ORDER_STATUS_META[status].label}`}
            >
              {ORDER_STATUS_META[status].label}
            </Button>
          ),
        )}
      </Stack>

      <Dialog
        open={confirmandoCancelamento}
        onClose={() => setConfirmandoCancelamento(false)}
        aria-labelledby="titulo-confirmacao-cancelamento"
      >
        <DialogTitle id="titulo-confirmacao-cancelamento">Cancelar este pedido?</DialogTitle>
        <DialogContent>
          <DialogContentText>
            O cancelamento e definitivo. CANCELADO e um status final, entao o pedido nao podera
            ser reativado depois. Para seguir com este cliente, sera preciso criar um novo pedido.
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setConfirmandoCancelamento(false)} autoFocus>
            Manter pedido
          </Button>
          <Button onClick={confirmarCancelamento} color="error" variant="contained">
            Cancelar pedido
          </Button>
        </DialogActions>
      </Dialog>
    </>
  )
}
