import React, { useState } from 'react'
import { format, isToday, isTomorrow, isPast, formatDistanceToNow } from 'date-fns'
import { X, Edit, Star, Pin, Archive, Tag, Clock, Calendar, User, CheckSquare, AlertCircle, Zap, Check } from 'lucide-react'
import { Todo, Category } from '../lib/supabase'

interface TodoViewerProps {
  todo: Todo
  categories: Category[]
  onClose: () => void
  onEdit: () => void
  onToggleFavorite: (id: string) => void
  onTogglePin: (id: string) => void
  onToggleArchive: (id: string) => void
  onToggleComplete: (id: string) => void
}

export const TodoViewer: React.FC<TodoViewerProps> = ({
  todo,
  categories,
  onClose,
  onEdit,
  onToggleFavorite,
  onTogglePin,
  onToggleArchive,
  onToggleComplete
}) => {
  const [localTodo, setLocalTodo] = useState(todo)

  const getCategory = () => {
    return categories.find(cat => cat.id === localTodo.category_id)
  }

  const category = getCategory()

  const getPriorityConfig = (priority: string) => {
    switch (priority) {
      case 'high': 
        return {
          gradient: 'from-red-500 to-pink-500',
          bg: 'bg-red-50 dark:bg-red-900/20',
          text: 'text-red-700 dark:text-red-300',
          icon: <Zap className="w-4 h-4" />
        }
      case 'medium': 
        return {
          gradient: 'from-yellow-500 to-orange-500',
          bg: 'bg-yellow-50 dark:bg-yellow-900/20',
          text: 'text-yellow-700 dark:text-yellow-300',
          icon: <AlertCircle className="w-4 h-4" />
        }
      case 'low': 
        return {
          gradient: 'from-green-500 to-emerald-500',
          bg: 'bg-green-50 dark:bg-green-900/20',
          text: 'text-green-700 dark:text-green-300',
          icon: <Clock className="w-4 h-4" />
        }
      default: 
        return {
          gradient: 'from-gray-500 to-gray-600',
          bg: 'bg-gray-50 dark:bg-gray-900/20',
          text: 'text-gray-700 dark:text-gray-300',
          icon: <Clock className="w-4 h-4" />
        }
    }
  }

  const getDueDateInfo = () => {
    if (!localTodo.due_date) return null
    
    const dueDate = new Date(localTodo.due_date)
    const isOverdue = isPast(dueDate) && !isToday(dueDate)
    
    let label = format(dueDate, 'EEEE, MMMM d, yyyy \'at\' h:mm a')
    let colorClass = 'text-gray-600 dark:text-gray-400'
    let bgClass = 'bg-gray-100 dark:bg-gray-700'
    let borderClass = 'border-gray-200 dark:border-gray-600'
    
    if (isToday(dueDate)) {
      label = `Today at ${format(dueDate, 'h:mm a')}`
      colorClass = 'text-blue-700 dark:text-blue-300'
      bgClass = 'bg-blue-50 dark:bg-blue-900/20'
      borderClass = 'border-blue-200 dark:border-blue-800'
    } else if (isTomorrow(dueDate)) {
      label = `Tomorrow at ${format(dueDate, 'h:mm a')}`
      colorClass = 'text-green-700 dark:text-green-300'
      bgClass = 'bg-green-50 dark:bg-green-900/20'
      borderClass = 'border-green-200 dark:border-green-800'
    } else if (isOverdue) {
      label = `Overdue • ${formatDistanceToNow(dueDate)} ago`
      colorClass = 'text-red-700 dark:text-red-300'
      bgClass = 'bg-red-50 dark:bg-red-900/20'
      borderClass = 'border-red-200 dark:border-red-800'
    }
    
    return { label, colorClass, bgClass, borderClass, isOverdue }
  }

  const priorityConfig = getPriorityConfig(localTodo.priority)
  const dueDateInfo = getDueDateInfo()

  const handleToggleFavorite = async () => {
    setLocalTodo(prev => ({ ...prev, is_favorite: !prev.is_favorite }))
    onToggleFavorite(localTodo.id)
  }

  const handleTogglePin = async () => {
    setLocalTodo(prev => ({ ...prev, is_pinned: !prev.is_pinned }))
    onTogglePin(localTodo.id)
  }

  const handleToggleArchive = async () => {
    setLocalTodo(prev => ({ ...prev, is_archived: !prev.is_archived }))
    onToggleArchive(localTodo.id)
  }

  const handleToggleComplete = async () => {
    setLocalTodo(prev => ({ ...prev, is_completed: !prev.is_completed }))
    onToggleComplete(localTodo.id)
  }

  // Update local state when todo prop changes
  React.useEffect(() => {
    setLocalTodo(todo)
  }, [todo])

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
      <div className="bg-white/95 dark:bg-gray-900/95 backdrop-blur-xl rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden border border-gray-200/50 dark:border-gray-700/50">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200/50 dark:border-gray-700/50 bg-gradient-to-r from-green-50/50 to-blue-50/50 dark:from-green-900/20 dark:to-blue-900/20">
          <div className="flex items-center gap-4 flex-1 min-w-0">
            {/* Completion Checkbox */}
            <button
              onClick={handleToggleComplete}
              className={`flex-shrink-0 w-8 h-8 rounded-full border-2 transition-all duration-300 flex items-center justify-center ${
                localTodo.is_completed
                  ? 'bg-green-500 border-green-500 text-white shadow-lg shadow-green-500/25'
                  : 'border-gray-300 dark:border-gray-600 hover:border-green-500 dark:hover:border-green-400 hover:bg-green-50 dark:hover:bg-green-900/20'
              }`}
            >
              {localTodo.is_completed && <Check className="w-5 h-5" />}
            </button>

            <div className="p-2 bg-gradient-to-br from-green-500 to-blue-600 rounded-xl">
              <CheckSquare className="w-5 h-5 text-white" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2 mb-1">
                {localTodo.is_pinned && (
                  <Pin className="w-4 h-4 text-blue-600 flex-shrink-0" />
                )}
                <h1 className={`text-2xl font-bold text-gray-900 dark:text-white truncate transition-all duration-200 ${
                  localTodo.is_completed ? 'line-through opacity-60' : ''
                }`}>
                  {localTodo.title}
                </h1>
              </div>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Last updated {format(new Date(localTodo.updated_at), 'MMM d, yyyy \'at\' h:mm a')}
              </p>
            </div>
          </div>
          
          <div className="flex items-center gap-2 ml-4">
            <button
              onClick={handleTogglePin}
              className={`p-2.5 rounded-xl transition-all duration-200 ${
                localTodo.is_pinned
                  ? 'text-blue-600 bg-blue-100 dark:bg-blue-900/30 shadow-sm'
                  : 'text-gray-400 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20'
              }`}
              title={localTodo.is_pinned ? 'Unpin todo' : 'Pin todo'}
            >
              <Pin className="w-5 h-5" />
            </button>
            
            <button
              onClick={handleToggleFavorite}
              className={`p-2.5 rounded-xl transition-all duration-200 ${
                localTodo.is_favorite
                  ? 'text-yellow-500 bg-yellow-100 dark:bg-yellow-900/30 shadow-sm'
                  : 'text-gray-400 hover:text-yellow-500 hover:bg-yellow-50 dark:hover:bg-yellow-900/20'
              }`}
              title={localTodo.is_favorite ? 'Remove from favorites' : 'Add to favorites'}
            >
              <Star className={`w-5 h-5 ${localTodo.is_favorite ? 'fill-current' : ''}`} />
            </button>
            
            <button
              onClick={handleToggleArchive}
              className={`p-2.5 rounded-xl transition-all duration-200 ${
                localTodo.is_archived
                  ? 'text-orange-600 bg-orange-100 dark:bg-orange-900/30 shadow-sm'
                  : 'text-gray-400 hover:text-orange-600 hover:bg-orange-50 dark:hover:bg-orange-900/20'
              }`}
              title={localTodo.is_archived ? 'Unarchive todo' : 'Archive todo'}
            >
              <Archive className="w-5 h-5" />
            </button>
            
            <div className="w-px h-6 bg-gray-300 dark:bg-gray-600 mx-2" />
            
            <button
              onClick={onEdit}
              className="flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-green-600 to-blue-600 hover:from-green-700 hover:to-blue-700 text-white rounded-xl transition-all duration-200 font-medium shadow-lg hover:shadow-xl transform hover:scale-105"
            >
              <Edit className="w-4 h-4" />
              Edit Todo
            </button>
            
            <button
              onClick={onClose}
              className="p-2.5 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-500 dark:text-gray-400 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Metadata */}
        <div className="p-6 border-b border-gray-200/50 dark:border-gray-700/50 bg-gradient-to-r from-gray-50/50 to-gray-100/50 dark:from-gray-800/50 dark:to-gray-700/50">
          <div className="flex flex-wrap items-center gap-4">
            {/* Priority */}
            <div className={`flex items-center gap-2 px-4 py-2 rounded-xl text-white bg-gradient-to-r ${priorityConfig.gradient} shadow-sm`}>
              {priorityConfig.icon}
              <span className="text-sm font-medium">
                {localTodo.priority.charAt(0).toUpperCase() + localTodo.priority.slice(1)} Priority
              </span>
            </div>

            {/* Category */}
            {category && (
              <div className="flex items-center gap-2.5 px-4 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl shadow-sm">
                <div 
                  className="w-3 h-3 rounded-full shadow-sm" 
                  style={{ backgroundColor: category.color }}
                />
                <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                  {category.name}
                </span>
              </div>
            )}

            {/* Due Date */}
            {dueDateInfo && (
              <div className={`flex items-center gap-2.5 px-4 py-2 rounded-xl border ${dueDateInfo.bgClass} ${dueDateInfo.borderClass}`}>
                {dueDateInfo.isOverdue ? (
                  <AlertCircle className="w-4 h-4 text-red-600 dark:text-red-400" />
                ) : (
                  <Calendar className="w-4 h-4 text-gray-500" />
                )}
                <span className={`text-sm font-medium ${dueDateInfo.colorClass}`}>
                  {dueDateInfo.label}
                </span>
              </div>
            )}

            {/* Status Badges */}
            <div className="flex items-center gap-2 ml-auto">
              {localTodo.is_favorite && (
                <div className="flex items-center gap-1.5 px-3 py-1.5 bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-300 rounded-lg">
                  <Star className="w-3 h-3 fill-current" />
                  <span className="text-xs font-medium">Favorite</span>
                </div>
              )}
              {localTodo.is_archived && (
                <div className="flex items-center gap-1.5 px-3 py-1.5 bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 rounded-lg">
                  <Archive className="w-3 h-3" />
                  <span className="text-xs font-medium">Archived</span>
                </div>
              )}
              {localTodo.is_completed && (
                <div className="flex items-center gap-1.5 px-3 py-1.5 bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300 rounded-lg">
                  <Check className="w-3 h-3" />
                  <span className="text-xs font-medium">Completed</span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="p-8 overflow-y-auto max-h-[calc(90vh-240px)]">
          <div className="max-w-4xl mx-auto">
            {localTodo.description ? (
              <div 
                className={`prose prose-lg prose-gray dark:prose-invert max-w-none text-gray-900 dark:text-white leading-relaxed transition-all duration-200 ${
                  localTodo.is_completed ? 'line-through opacity-60' : ''
                }`}
                style={{ 
                  fontSize: '17px', 
                  lineHeight: '1.7',
                  fontFamily: 'ui-sans-serif, system-ui, sans-serif'
                }}
              >
                {localTodo.description}
              </div>
            ) : (
              <div className="text-center py-12">
                <CheckSquare className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-500 dark:text-gray-400 text-lg">No description for this todo</p>
                <button
                  onClick={onEdit}
                  className="mt-4 text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300 font-medium"
                >
                  Add a description →
                </button>
              </div>
            )}

            {/* Tags */}
            {localTodo.tags && localTodo.tags.length > 0 && (
              <div className="mt-8 pt-8 border-t border-gray-200 dark:border-gray-700">
                <div className="flex items-center gap-2 mb-4">
                  <Tag className="w-4 h-4 text-gray-500" />
                  <h3 className="text-lg font-medium text-gray-900 dark:text-white">Tags</h3>
                </div>
                <div className="flex flex-wrap gap-2">
                  {localTodo.tags.map((tag) => (
                    <span
                      key={tag}
                      className="px-3 py-2 bg-gradient-to-r from-blue-100 to-purple-100 dark:from-blue-900/30 dark:to-purple-900/30 text-blue-700 dark:text-blue-300 rounded-lg text-sm border border-blue-200/50 dark:border-blue-800/50 font-medium"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-gray-200/50 dark:border-gray-700/50 bg-gradient-to-r from-gray-50/50 to-gray-100/50 dark:from-gray-800/50 dark:to-gray-700/50">
          <div className="flex items-center justify-between text-sm text-gray-500 dark:text-gray-400">
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <User className="w-4 h-4" />
                <span>Todo ID: {localTodo.id.slice(0, 8)}...</span>
              </div>
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4" />
                <span>Created {format(new Date(localTodo.created_at), 'MMM d, yyyy \'at\' h:mm a')}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}