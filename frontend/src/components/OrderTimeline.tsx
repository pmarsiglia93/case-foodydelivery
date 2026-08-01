import Timeline from '@mui/lab/Timeline'
import TimelineConnector from '@mui/lab/TimelineConnector'
import TimelineContent from '@mui/lab/TimelineContent'
import TimelineDot from '@mui/lab/TimelineDot'
import TimelineItem from '@mui/lab/TimelineItem'
import TimelineOppositeContent from '@mui/lab/TimelineOppositeContent'
import TimelineSeparator from '@mui/lab/TimelineSeparator'
import Typography from '@mui/material/Typography'
import { ORDER_STATUS_META } from '../constants/orderStatus'
import { formatDateTime } from '../utils/format'
import type { OrderStatusHistoryEntry } from '../types'

const DOT_COLOR = {
  default: 'grey',
  warning: 'warning',
  info: 'info',
  success: 'success',
  error: 'error',
} as const

export function OrderTimeline({ history }: { history: OrderStatusHistoryEntry[] }) {
  return (
    <Timeline sx={{ px: 0, m: 0 }}>
      {history.map((entry, index) => {
        const meta = ORDER_STATUS_META[entry.toStatus]
        return (
          <TimelineItem key={entry.id}>
            <TimelineOppositeContent sx={{ flex: 0.35 }} color="text.secondary" variant="body2">
              {formatDateTime(entry.changedAt)}
            </TimelineOppositeContent>
            <TimelineSeparator>
              <TimelineDot color={DOT_COLOR[meta.color]} />
              {index < history.length - 1 ? <TimelineConnector /> : null}
            </TimelineSeparator>
            <TimelineContent>
              <Typography variant="subtitle2">{meta.label}</Typography>
              <Typography variant="caption" color="text.secondary">
                {entry.fromStatus
                  ? `Veio de ${ORDER_STATUS_META[entry.fromStatus].label}`
                  : 'Pedido registrado'}
                {entry.changedBy ? ` por ${entry.changedBy}` : ''}
              </Typography>
            </TimelineContent>
          </TimelineItem>
        )
      })}
    </Timeline>
  )
}
