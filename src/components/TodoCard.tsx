import React from 'react'
import { format, isToday, isTomorrow, isPast, formatDistanceToNow } from 'date-fns'
import { Check, Clock, Edit, Trash2, Pin, Tag, Calendar, AlertCircle, MoreHorizontal, Zap, Star, Archive, Eye } from 'lucide-react'
import { Todo, Category } from '../lib/supabase'

interface TodoCardProps {
  todo: Todo
  categories: Category[]
  onEdit: (todo: Todo) => void
  onView: (todo: Todo) => void
  onDelete: (id: string) => void
  onToggleComplete: (id: string) => void
  onTogglePin: (id: string) => void
  onToggleFavorite: (id: string) => void
  onToggleArchive: (id: string) => void
}

export const TodoCard: React.FC<TodoCardProps> = ({
  todo,
  categories,
  onEdit,
  onView,
  onDelete,
  onToggleComplete,
  onTogglePin,
  onToggleFavorite,
  onToggleArchive
}) => {
  const getCategory = () => {
    return categories.find(cat => cat.id === todo.category_id)
  }

  const category = getCategory()

  const getPriorityConfig = (priority: string) => {
    switch (priority) {
      case 'high': 
        return {
          gradient: 'from-red-500 to-pink-500',
          bg: 'bg-red-50 dark:bg-red-900/20',
          border: 'border-red-200 dark:border-red-800',
          text: 'text-red-700 dark:text-red-300',
          icon: <Zap className="w-3 h-3" />
        }
      case 'medium': 
        return {
          gradient: 'from-yellow-500 to-orange-500',
          bg: 'bg-yellow-50 dark:bg-yellow-900/20',
          border: 'border-yellow-200 dark:border-yellow-800',
          text: 'text-yellow-700 dark:text-yellow-300',
          icon: <AlertCircle className="w-3 h-3" />
        }
      case 'low': 
        return {
          gradient: 'from-green-500 to-emerald-500',
          bg: 'bg-green-50 dark:bg-green-900/20',
          border: 'border-green-200 dark:border-green-800',
          text: 'text-green-700 dark:text-green-300',
          icon: <Clock className="w-3 h-3" />
        }
      default: 
        return {
          gradient: 'from-gray-500 to-gray-600',
          bg: 'bg-gray-50 dark:bg-gray-900/20',
          border: 'border-gray-200 dark:border-gray-800',
          text: 'text-gray-700 dark:text-gray-300',
          icon: <Clock className="w-3 h-3" />
        }
    }
  }

  const getDueDateInfo = () => {
    if (!todo.due_date) return null
    
    const dueDate = new Date(todo.due_date)
    const isOverdue = isPast(dueDate) && !isToday(dueDate)
    
    let label = format(dueDate, 'MMM d, h:mm a')
    let colorClass = 'text-gray-600 dark:text-gray-400'
    let bgClass = 'bg-gray-100 dark:bg-gray-700'
    let borderClass = 'border-gray-200 dark:border-gray-600'
    
    if (isToday(dueDate)) {
      label = `Today, ${format(dueDate, 'h:mm a')}`
      colorClass = 'text-blue-700 dark:text-blue-300'
      bgClass = 'bg-blue-50 dark:bg-blue-900/20'
      borderClass = 'border-blue-200 dark:border-blue-800'
    } else if (isTomorrow(dueDate)) {
      label = `Tomorrow, ${format(dueDate, 'h:mm a')}`
      colorClass = 'text-green-700 dark:text-green-300'
      bgClass = 'bg-green-50 dark:bg-green-900/20'
      borderClass = 'border-green-200 dark:border-green-800'
    } else if (isOverdue) {
      label = `Overdue • ${formatDistanceToNow(dueDate)} ago`
      colorClass = 'text-red-700 dark:text-red-300'
      bgClass = 'bg-red-50 dark:bg-red-900/20'
      borderClass = 'border-red-200 dark:border-red-800'
    } else {
      label = `${format(dueDate, 'MMM d')} • ${formatDistanceToNow(dueDate, { addSuffix: true })}`
    }
    
    return { label, colorClass, bgClass, borderClass, isOverdue }
  }

  const dueDateInfo = getDueDateInfo()
  const priorityConfig = getPriorityConfig(todo.priority)

  return (
    <div className={`group relative bg-white/90 dark:bg-gray-800/90 backdrop-blur-sm rounded-2xl shadow-sm border border-gray-200/50 dark:border-gray-700/50 hover:shadow-xl hover:shadow-blue-500/10 transition-all duration-300 overflow-hidden ${
      todo.is_pinned ? 'ring-2 ring-blue-500/20 shadow-blue-500/10' : ''
    } ${todo.is_completed ? 'opacity-75' : ''}`}>
      
      {/* Priority Indicator Bar */}
      <div className={`h-1 bg-gradient-to-r ${priorityConfig.gradient}`} />

      {/* Pin Indicator */}
      {todo.is_pinned && (
        <div className="absolute top-3 right-3 w-6 h-6 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center shadow-lg z-10">
          <Pin className="w-3 h-3 text-white" />
        </div>
      )}

      <div className="p-6">
        {/* Header */}
        <div className="flex items-start gap-4 mb-4">
          {/* Checkbox */}
          <button
            onClick={() => onToggleComplete(todo.id)}
            className={`flex-shrink-0 w-7 h-7 rounded-full border-2 transition-all duration-300 flex items-center justify-center group-hover:scale-110 ${
              todo.is_completed
                ? 'bg-green-500 border-green-500 text-white shadow-lg shadow-green-500/25'
                : 'border-gray-300 dark:border-gray-600 hover:border-green-500 dark:hover:border-green-400 hover:bg-green-50 dark:hover:bg-green-900/20'
            }`}
          >
            {todo.is_completed && <Check className="w-4 h-4" />}
          </button>

          {/* Content */}
          <div className="flex-1 min-w-0">
            <h3 
              className={`text-lg font-semibold text-gray-900 dark:text-white line-clamp-2 transition-all duration-200 leading-tight cursor-pointer hover:text-blue-600 dark:hover:text-blue-400 ${
                todo.is_completed ? 'line-through opacity-60' : ''
              }`}
              onClick={() => onView(todo)}
            >
              {todo.title}
            </h3>
            {todo.description && (
              <p 
                className={`text-gray-600 dark:text-gray-300 text-sm mt-2 line-clamp-2 transition-all duration-200 leading-relaxed cursor-pointer hover:text-gray-800 dark:hover:text-gray-200 ${
                  todo.is_completed ? 'line-through opacity-60' : ''
                }`}
                onClick={() => onView(todo)}
              >
                {todo.description}
              </p>
            )}
          </div>

          {/* Quick Actions */}
          <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-all duration-200">
            <button
              onClick={() => onToggleFavorite(todo.id)}
              className={`p-2 rounded-lg transition-all duration-200 ${
                todo.is_favorite
                  ? 'text-yellow-500 bg-yellow-50 dark:bg-yellow-900/20'
                  : 'text-gray-400 hover:text-yellow-500 hover:bg-yellow-50 dark:hover:bg-yellow-900/20'
              }`}
              title={todo.is_favorite ? 'Remove from favorites' : 'Add to favorites'}
            >
              <Star className={`w-4 h-4 ${todo.is_favorite ? 'fill-current' : ''}`} />
            </button>

            <div className="relative group/menu">
              <button className="p-2 rounded-lg text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition-all duration-200">
                <MoreHorizontal className="w-4 h-4" />
              </button>
              
              {/* Dropdown Menu */}
              <div className="absolute right-0 top-full mt-1 w-40 bg-white dark:bg-gray-800 rounded-xl shadow-xl border border-gray-200 dark:border-gray-700 py-2 opacity-0 invisible group-hover/menu:opacity-100 group-hover/menu:visible transition-all duration-200 z-20">
                <button
                  onClick={() => onView(todo)}
                  className="w-full flex items-center gap-2 px-3 py-2 text-left text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                >
                  <Eye className="w-4 h-4" />
                  View
                </button>
                <button
                  onClick={() => onEdit(todo)}
                  className="w-full flex items-center gap-2 px-3 py-2 text-left text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                >
                  <Edit className="w-4 h-4" />
                  Edit
                </button>
                <button
                  onClick={() => onTogglePin(todo.id)}
                  className="w-full flex items-center gap-2 px-3 py-2 text-left text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                >
                  <Pin className="w-4 h-4" />
                  {todo.is_pinned ? 'Unpin' : 'Pin'}
                </button>
                <button
                  onClick={() => onToggleArchive(todo.id)}
                  className="w-full flex items-center gap-2 px-3 py-2 text-left text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                >
                  <Archive className="w-4 h-4" />
                  {todo.is_archived ? 'Unarchive' : 'Archive'}
                </button>
                <hr className="my-1 border-gray-200 dark:border-gray-700" />
                <button
                  onClick={() => onDelete(todo.id)}
                  className="w-full flex items-center gap-2 px-3 py-2 text-left text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                  Delete
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Metadata */}
        <div className="space-y-3">
          {/* Category and Tags Row */}
          <div className="flex items-center gap-2 flex-wrap">
            {category && (
              <div className="flex items-center gap-2 px-3 py-1.5 bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-900/20 dark:to-purple-900/20 border border-blue-200/50 dark:border-blue-800/50 rounded-lg">
                <div 
                  className="w-2.5 h-2.5 rounded-full shadow-sm" 
                  style={{ backgroundColor: category.color }}
                />
                <span className="text-xs font-medium text-blue-700 dark:text-blue-300">
                  {category.name}
                </span>
              </div>
            )}
            
            {todo.tags && todo.tags.length > 0 && (
              <div className="flex items-center gap-1.5 px-3 py-1.5 bg-gray-100 dark:bg-gray-700 rounded-lg">
                <Tag className="w-3 h-3 text-gray-500" />
                <span className="text-xs font-medium text-gray-600 dark:text-gray-300">
                  {todo.tags.length} tag{todo.tags.length !== 1 ? 's' : ''}
                </span>
              </div>
            )}

            {todo.is_favorite && (
              <div className="flex items-center gap-1.5 px-3 py-1.5 bg-yellow-100 dark:bg-yellow-900/30 rounded-lg">
                <Star className="w-3 h-3 text-yellow-600 fill-current" />
                <span className="text-xs font-medium text-yellow-700 dark:text-yellow-300">
                  Favorite
                </span>
              </div>
            )}

            {todo.is_archived && (
              <div className="flex items-center gap-1.5 px-3 py-1.5 bg-gray-100 dark:bg-gray-700 rounded-lg">
                <Archive className="w-3 h-3 text-gray-600" />
                <span className="text-xs font-medium text-gray-600 dark:text-gray-300">
                  Archived
                </span>
              </div>
            )}
          </div>

          {/* Priority and Due Date Row */}
          <div className="flex items-center gap-2 flex-wrap">
            <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border ${priorityConfig.bg} ${priorityConfig.border}`}>
              {priorityConfig.icon}
              <span className={`text-xs font-medium ${priorityConfig.text}`}>
                {todo.priority.charAt(0).toUpperCase() + todo.priority.slice(1)}
              </span>
            </div>

            {dueDateInfo && (
              <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border ${dueDateInfo.bgClass} ${dueDateInfo.borderClass}`}>
                {dueDateInfo.isOverdue ? (
                  <AlertCircle className="w-3 h-3 text-red-600 dark:text-red-400" />
                ) : (
                  <Calendar className="w-3 h-3 text-gray-500" />
                )}
                <span className={`text-xs font-medium ${dueDateInfo.colorClass}`}>
                  {dueDateInfo.label}
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between pt-4 mt-4 border-t border-gray-100 dark:border-gray-700">
          <div className="flex items-center gap-1.5 text-xs text-gray-500 dark:text-gray-400">
            <Clock className="w-3 h-3" />
            <span>Created {format(new Date(todo.created_at), 'MMM d')}</span>
          </div>
          {todo.is_completed && (
            <div className="flex items-center gap-1.5">
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
              <span className="text-xs text-green-600 dark:text-green-400 font-medium">
                Completed
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Hover Overlay */}
      <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 to-purple-500/5 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />
    </div>
  )
}