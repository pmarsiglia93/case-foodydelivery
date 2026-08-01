import { useContext } from 'react'
import { FeedbackContext } from '../contexts/FeedbackContext'

export function useFeedback() {
  const context = useContext(FeedbackContext)
  if (!context) {
    throw new Error('useFeedback precisa estar dentro de FeedbackProvider')
  }
  return context
}
