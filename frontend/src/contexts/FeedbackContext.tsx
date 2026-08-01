import { createContext, useCallback, useMemo, useState, type ReactNode } from 'react'
import Alert, { type AlertColor } from '@mui/material/Alert'
import Snackbar from '@mui/material/Snackbar'

interface FeedbackContextValue {
  showMessage: (message: string, severity?: AlertColor) => void
}

export const FeedbackContext = createContext<FeedbackContextValue | undefined>(undefined)

interface FeedbackState {
  open: boolean
  message: string
  severity: AlertColor
}

const initialState: FeedbackState = { open: false, message: '', severity: 'success' }

export function FeedbackProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<FeedbackState>(initialState)

  const showMessage = useCallback((message: string, severity: AlertColor = 'success') => {
    setState({ open: true, message, severity })
  }, [])

  const handleClose = useCallback(() => {
    setState((current) => ({ ...current, open: false }))
  }, [])

  const value = useMemo(() => ({ showMessage }), [showMessage])

  return (
    <FeedbackContext.Provider value={value}>
      {children}
      <Snackbar
        open={state.open}
        autoHideDuration={5000}
        onClose={handleClose}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert onClose={handleClose} severity={state.severity} variant="filled" sx={{ width: '100%' }}>
          {state.message}
        </Alert>
      </Snackbar>
    </FeedbackContext.Provider>
  )
}
