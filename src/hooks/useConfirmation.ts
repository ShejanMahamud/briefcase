import { useState } from 'react'

interface ConfirmationState {
  isOpen: boolean
  title: string
  message: string
  confirmText?: string
  cancelText?: string
  type?: 'danger' | 'warning' | 'info'
  icon?: 'delete' | 'archive' | 'pin' | 'star' | 'warning'
  onConfirm?: () => void
}

export const useConfirmation = () => {
  const [confirmation, setConfirmation] = useState<ConfirmationState>({
    isOpen: false,
    title: '',
    message: '',
    confirmText: 'Confirm',
    cancelText: 'Cancel',
    type: 'warning',
    icon: 'warning'
  })

  const showConfirmation = (config: Omit<ConfirmationState, 'isOpen'>) => {
    setConfirmation({
      ...config,
      isOpen: true
    })
  }

  const hideConfirmation = () => {
    setConfirmation(prev => ({ ...prev, isOpen: false }))
  }

  const handleConfirm = () => {
    if (confirmation.onConfirm) {
      confirmation.onConfirm()
    }
    hideConfirmation()
  }

  return {
    confirmation,
    showConfirmation,
    hideConfirmation,
    handleConfirm
  }
}