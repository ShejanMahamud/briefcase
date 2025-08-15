import { useState } from 'react'

interface NotificationState {
  isOpen: boolean
  title: string
  message?: string
  type?: 'success' | 'error' | 'warning' | 'info'
  icon?: 'check' | 'error' | 'warning' | 'info' | 'delete' | 'star' | 'pin' | 'archive'
  autoClose?: boolean
  duration?: number
}

export const useNotification = () => {
  const [notification, setNotification] = useState<NotificationState>({
    isOpen: false,
    title: '',
    message: '',
    type: 'info',
    autoClose: true,
    duration: 3000
  })

  const showNotification = (config: Omit<NotificationState, 'isOpen'>) => {
    setNotification({
      ...config,
      isOpen: true
    })
  }

  const hideNotification = () => {
    setNotification(prev => ({ ...prev, isOpen: false }))
  }

  const showSuccess = (title: string, message?: string, icon?: NotificationState['icon']) => {
    showNotification({ title, message, type: 'success', icon })
  }

  const showError = (title: string, message?: string, icon?: NotificationState['icon']) => {
    showNotification({ title, message, type: 'error', icon })
  }

  const showWarning = (title: string, message?: string, icon?: NotificationState['icon']) => {
    showNotification({ title, message, type: 'warning', icon })
  }

  const showInfo = (title: string, message?: string, icon?: NotificationState['icon']) => {
    showNotification({ title, message, type: 'info', icon })
  }

  return {
    notification,
    showNotification,
    hideNotification,
    showSuccess,
    showError,
    showWarning,
    showInfo
  }
}