import React, { useEffect, useState } from 'react'
import { Check, X, AlertTriangle, Info, Trash2, Star, Pin, Archive } from 'lucide-react'

interface NotificationToastProps {
  isOpen: boolean
  onClose: () => void
  title: string
  message?: string
  type?: 'success' | 'error' | 'warning' | 'info'
  icon?: 'check' | 'error' | 'warning' | 'info' | 'delete' | 'star' | 'pin' | 'archive'
  autoClose?: boolean
  duration?: number
}

export const NotificationToast: React.FC<NotificationToastProps> = ({
  isOpen,
  onClose,
  title,
  message,
  type = 'info',
  icon,
  autoClose = true,
  duration = 3000
}) => {
  const [isVisible, setIsVisible] = useState(false)

  useEffect(() => {
    if (isOpen) {
      setIsVisible(true)
      if (autoClose) {
        const timer = setTimeout(() => {
          setIsVisible(false)
          setTimeout(onClose, 300) // Wait for animation to complete
        }, duration)
        return () => clearTimeout(timer)
      }
    } else {
      setIsVisible(false)
    }
  }, [isOpen, autoClose, duration, onClose])

  if (!isOpen) return null

  const getTypeStyles = () => {
    switch (type) {
      case 'success':
        return {
          bg: 'bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800',
          iconBg: 'bg-green-100 dark:bg-green-900/30',
          iconColor: 'text-green-600 dark:text-green-400',
          titleColor: 'text-green-800 dark:text-green-200',
          messageColor: 'text-green-700 dark:text-green-300'
        }
      case 'error':
        return {
          bg: 'bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800',
          iconBg: 'bg-red-100 dark:bg-red-900/30',
          iconColor: 'text-red-600 dark:text-red-400',
          titleColor: 'text-red-800 dark:text-red-200',
          messageColor: 'text-red-700 dark:text-red-300'
        }
      case 'warning':
        return {
          bg: 'bg-yellow-50 dark:bg-yellow-900/20 border-yellow-200 dark:border-yellow-800',
          iconBg: 'bg-yellow-100 dark:bg-yellow-900/30',
          iconColor: 'text-yellow-600 dark:text-yellow-400',
          titleColor: 'text-yellow-800 dark:text-yellow-200',
          messageColor: 'text-yellow-700 dark:text-yellow-300'
        }
      case 'info':
      default:
        return {
          bg: 'bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800',
          iconBg: 'bg-blue-100 dark:bg-blue-900/30',
          iconColor: 'text-blue-600 dark:text-blue-400',
          titleColor: 'text-blue-800 dark:text-blue-200',
          messageColor: 'text-blue-700 dark:text-blue-300'
        }
    }
  }

  const getIcon = () => {
    if (icon) {
      switch (icon) {
        case 'check':
          return <Check className="w-4 h-4" />
        case 'error':
          return <X className="w-4 h-4" />
        case 'warning':
          return <AlertTriangle className="w-4 h-4" />
        case 'delete':
          return <Trash2 className="w-4 h-4" />
        case 'star':
          return <Star className="w-4 h-4" />
        case 'pin':
          return <Pin className="w-4 h-4" />
        case 'archive':
          return <Archive className="w-4 h-4" />
        case 'info':
        default:
          return <Info className="w-4 h-4" />
      }
    }

    // Default icons based on type
    switch (type) {
      case 'success':
        return <Check className="w-4 h-4" />
      case 'error':
        return <X className="w-4 h-4" />
      case 'warning':
        return <AlertTriangle className="w-4 h-4" />
      case 'info':
      default:
        return <Info className="w-4 h-4" />
    }
  }

  const styles = getTypeStyles()

  return (
    <div className="fixed top-4 right-4 z-[80]">
      <div className={`transform transition-all duration-300 ${
        isVisible ? 'translate-x-0 opacity-100' : 'translate-x-full opacity-0'
      }`}>
        <div className={`max-w-sm w-full rounded-xl border shadow-lg backdrop-blur-sm ${styles.bg}`}>
          <div className="p-4">
            <div className="flex items-start gap-3">
              <div className={`p-2 rounded-lg ${styles.iconBg} flex-shrink-0`}>
                <div className={styles.iconColor}>
                  {getIcon()}
                </div>
              </div>
              <div className="flex-1 min-w-0">
                <h4 className={`font-medium ${styles.titleColor}`}>
                  {title}
                </h4>
                {message && (
                  <p className={`text-sm mt-1 ${styles.messageColor}`}>
                    {message}
                  </p>
                )}
              </div>
              <button
                onClick={() => {
                  setIsVisible(false)
                  setTimeout(onClose, 300)
                }}
                className="p-1 rounded-lg hover:bg-white/50 dark:hover:bg-gray-800/50 text-gray-500 dark:text-gray-400 transition-colors flex-shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}