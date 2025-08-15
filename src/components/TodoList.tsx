import React, { useState, useMemo } from 'react'
import { Plus, Filter, CheckSquare, Clock, Calendar, BarChart3, TrendingUp, AlertCircle, CheckCircle2 } from 'lucide-react'
import { TodoCard } from './TodoCard'
import { TodoEditor } from './TodoEditor'
import { EmptyState } from './EmptyState'
import { Todo, Category } from '../lib/supabase'

interface TodoListProps {
  todos: Todo[]
  categories: Category[]
  onCreateTodo: (todoData: any) => Promise<void>
  onUpdateTodo: (id: string, updates: Partial<Todo>) => Promise<void>
  onDeleteTodo: (id: string) => Promise<void>
  onToggleComplete: (id: string) => Promise<void>
  onTogglePin: (id: string) => Promise<void>
  searchTerm: string
  onSearchChange: (term: string) => void
}

export const TodoList: React.FC<TodoListProps> = ({
  todos,
  categories,
  onCreateTodo,
  onUpdateTodo,
  onDeleteTodo,
  onToggleComplete,
  onTogglePin,
  searchTerm,
  onSearchChange
}) => {
  const [selectedCategory, setSelectedCategory] = useState('all')
  const [priorityFilter, setPriorityFilter] = useState('all')
  const [viewMode, setViewMode] = useState<'all' | 'pending' | 'completed'>('all')
  const [editingTodo, setEditingTodo] = useState<Todo | null>(null)
  const [showEditor, setShowEditor] = useState(false)

  // Calculate statistics
  const stats = useMemo(() => {
    const total = todos.length
    const completed = todos.filter(todo => todo.is_completed).length
    const pending = total - completed
    const overdue = todos.filter(todo => 
      todo.due_date && 
      new Date(todo.due_date) < new Date() && 
      !todo.is_completed
    ).length
    const highPriority = todos.filter(todo => 
      todo.priority === 'high' && !todo.is_completed
    ).length
    
    return { total, completed, pending, overdue, highPriority }
  }, [todos])

  // Filter todos
  const filteredTodos = useMemo(() => {
    let filtered = todos

    // View mode filter
    if (viewMode === 'pending') {
      filtered = filtered.filter(todo => !todo.is_completed)
    } else if (viewMode === 'completed') {
      filtered = filtered.filter(todo => todo.is_completed)
    }

    // Search filter (using searchTerm from header)
    if (searchTerm) {
      filtered = filtered.filter(todo =>
        todo.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        todo.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
        todo.tags.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()))
      )
    }

    // Category filter
    if (selectedCategory !== 'all') {
      filtered = filtered.filter(todo => todo.category_id === selectedCategory)
    }

    // Priority filter
    if (priorityFilter !== 'all') {
      filtered = filtered.filter(todo => todo.priority === priorityFilter)
    }

    // Sort by pinned first, then by completion status, then by due date, then by created date
    return filtered.sort((a, b) => {
      if (a.is_pinned && !b.is_pinned) return -1
      if (!a.is_pinned && b.is_pinned) return 1
      if (a.is_completed && !b.is_completed) return 1
      if (!a.is_completed && b.is_completed) return -1
      
      // Sort by due date (overdue first, then upcoming)
      if (a.due_date && b.due_date) {
        return new Date(a.due_date).getTime() - new Date(b.due_date).getTime()
      }
      if (a.due_date && !b.due_date) return -1
      if (!a.due_date && b.due_date) return 1
      
      return new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    })
  }, [todos, searchTerm, selectedCategory, priorityFilter, viewMode])

  const handleNewTodo = () => {
    setEditingTodo(null)
    setShowEditor(true)
  }

  const handleEditTodo = (todo: Todo) => {
    setEditingTodo(todo)
    setShowEditor(true)
  }

  const handleSaveTodo = async (todoData: any) => {
    try {
      if (editingTodo) {
        await onUpdateTodo(editingTodo.id, todoData)
      } else {
        await onCreateTodo(todoData)
      }
      setShowEditor(false)
      setEditingTodo(null)
    } catch (error) {
      console.error('Error saving todo:', error)
    }
  }

  const getEmptyStateContent = () => {
    if (searchTerm) {
      return {
        icon: <CheckSquare className="w-20 h-20 text-gray-300 dark:text-gray-600" />,
        title: 'No todos found',
        description: `No todos match your search for "${searchTerm}". Try different keywords or browse all todos.`
      }
    } else if (viewMode === 'completed') {
      return {
        icon: <CheckCircle2 className="w-20 h-20 text-gray-300 dark:text-gray-600" />,
        title: 'No completed todos yet',
        description: 'Complete some todos to see them here. Keep up the great work!'
      }
    } else if (viewMode === 'pending') {
      return {
        icon: <Clock className="w-20 h-20 text-gray-300 dark:text-gray-600" />,
        title: 'All caught up!',
        description: 'No pending todos. You\'re doing great! Add new todos to stay productive.'
      }
    } else {
      return {
        icon: <CheckSquare className="w-20 h-20 text-gray-300 dark:text-gray-600" />,
        title: 'Welcome to your Todo Dashboard',
        description: 'Start organizing your tasks by creating your first todo. Stay productive and achieve your goals!'
      }
    }
  }

  return (
    <div className="space-y-8">
      {/* Statistics Cards */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        <div className="bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 p-4 rounded-xl border border-blue-200/50 dark:border-blue-800/50">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-500 rounded-lg">
              <BarChart3 className="w-4 h-4 text-white" />
            </div>
            <div>
              <p className="text-2xl font-bold text-blue-600 dark:text-blue-400">{stats.total}</p>
              <p className="text-xs text-blue-600/70 dark:text-blue-400/70 font-medium">Total</p>
            </div>
          </div>
        </div>

        <div className="bg-gradient-to-br from-orange-50 to-yellow-50 dark:from-orange-900/20 dark:to-yellow-900/20 p-4 rounded-xl border border-orange-200/50 dark:border-orange-800/50">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-orange-500 rounded-lg">
              <Clock className="w-4 h-4 text-white" />
            </div>
            <div>
              <p className="text-2xl font-bold text-orange-600 dark:text-orange-400">{stats.pending}</p>
              <p className="text-xs text-orange-600/70 dark:text-orange-400/70 font-medium">Pending</p>
            </div>
          </div>
        </div>

        <div className="bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 p-4 rounded-xl border border-green-200/50 dark:border-green-800/50">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-green-500 rounded-lg">
              <CheckCircle2 className="w-4 h-4 text-white" />
            </div>
            <div>
              <p className="text-2xl font-bold text-green-600 dark:text-green-400">{stats.completed}</p>
              <p className="text-xs text-green-600/70 dark:text-green-400/70 font-medium">Completed</p>
            </div>
          </div>
        </div>

        <div className="bg-gradient-to-br from-red-50 to-pink-50 dark:from-red-900/20 dark:to-pink-900/20 p-4 rounded-xl border border-red-200/50 dark:border-red-800/50">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-red-500 rounded-lg">
              <AlertCircle className="w-4 h-4 text-white" />
            </div>
            <div>
              <p className="text-2xl font-bold text-red-600 dark:text-red-400">{stats.overdue}</p>
              <p className="text-xs text-red-600/70 dark:text-red-400/70 font-medium">Overdue</p>
            </div>
          </div>
        </div>

        <div className="bg-gradient-to-br from-purple-50 to-pink-50 dark:from-purple-900/20 dark:to-pink-900/20 p-4 rounded-xl border border-purple-200/50 dark:border-purple-800/50">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-purple-500 rounded-lg">
              <TrendingUp className="w-4 h-4 text-white" />
            </div>
            <div>
              <p className="text-2xl font-bold text-purple-600 dark:text-purple-400">{stats.highPriority}</p>
              <p className="text-xs text-purple-600/70 dark:text-purple-400/70 font-medium">High Priority</p>
            </div>
          </div>
        </div>
      </div>

      {/* View Mode Tabs and Quick Filters */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        {/* View Mode Tabs */}
        <div className="flex items-center bg-white dark:bg-gray-800 rounded-xl p-1 shadow-sm border border-gray-200 dark:border-gray-700">
          <button
            onClick={() => setViewMode('all')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-lg transition-all duration-200 text-sm font-medium ${
              viewMode === 'all'
                ? 'bg-gradient-to-r from-blue-500 to-purple-600 text-white shadow-sm'
                : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200'
            }`}
          >
            <BarChart3 className="w-4 h-4" />
            All ({stats.total})
          </button>
          <button
            onClick={() => setViewMode('pending')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-lg transition-all duration-200 text-sm font-medium ${
              viewMode === 'pending'
                ? 'bg-gradient-to-r from-orange-500 to-yellow-500 text-white shadow-sm'
                : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200'
            }`}
          >
            <Clock className="w-4 h-4" />
            Pending ({stats.pending})
          </button>
          <button
            onClick={() => setViewMode('completed')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-lg transition-all duration-200 text-sm font-medium ${
              viewMode === 'completed'
                ? 'bg-gradient-to-r from-green-500 to-emerald-500 text-white shadow-sm'
                : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200'
            }`}
          >
            <CheckCircle2 className="w-4 h-4" />
            Completed ({stats.completed})
          </button>
        </div>

        {/* Quick Filters */}
        <div className="flex items-center gap-2">
          {stats.overdue > 0 && (
            <button
              onClick={() => {
                setViewMode('pending')
                setPriorityFilter('all')
                setSelectedCategory('all')
                onSearchChange('')
              }}
              className="flex items-center gap-2 px-3 py-2 bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300 rounded-lg text-sm font-medium hover:bg-red-200 dark:hover:bg-red-900/50 transition-colors"
            >
              <AlertCircle className="w-4 h-4" />
              {stats.overdue} Overdue
            </button>
          )}
          {stats.highPriority > 0 && (
            <button
              onClick={() => {
                setViewMode('pending')
                setPriorityFilter('high')
                setSelectedCategory('all')
                onSearchChange('')
              }}
              className="flex items-center gap-2 px-3 py-2 bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300 rounded-lg text-sm font-medium hover:bg-purple-200 dark:hover:bg-purple-900/50 transition-colors"
            >
              <TrendingUp className="w-4 h-4" />
              {stats.highPriority} High Priority
            </button>
          )}
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm rounded-xl border border-gray-200/50 dark:border-gray-700/50 p-6 shadow-sm">
        <div className="flex flex-col sm:flex-row gap-4">
          {/* Category Filter */}
          <div className="flex-1">
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="w-full px-4 py-3 border border-gray-200 dark:border-gray-700 rounded-xl focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 bg-white dark:bg-gray-800 text-gray-900 dark:text-white transition-all duration-200"
            >
              <option value="all">All Categories</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>

          {/* Priority Filter */}
          <div className="flex-1">
            <select
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value)}
              className="w-full px-4 py-3 border border-gray-200 dark:border-gray-700 rounded-xl focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 bg-white dark:bg-gray-800 text-gray-900 dark:text-white transition-all duration-200"
            >
              <option value="all">All Priorities</option>
              <option value="high">High Priority</option>
              <option value="medium">Medium Priority</option>
              <option value="low">Low Priority</option>
            </select>
          </div>

          {/* Clear Filters */}
          {(searchTerm || selectedCategory !== 'all' || priorityFilter !== 'all') && (
            <button
              onClick={() => {
                onSearchChange('')
                setSelectedCategory('all')
                setPriorityFilter('all')
              }}
              className="px-6 py-3 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200 border border-gray-200 dark:border-gray-700 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-700 transition-all duration-200 whitespace-nowrap"
            >
              Clear Filters
            </button>
          )}
        </div>

        {/* Active Filters Display */}
        {(searchTerm || selectedCategory !== 'all' || priorityFilter !== 'all') && (
          <div className="flex items-center gap-2 mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
            <Filter className="w-4 h-4 text-gray-500" />
            <span className="text-sm text-gray-600 dark:text-gray-400">Active filters:</span>
            {searchTerm && (
              <span className="px-2 py-1 bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 rounded-md text-xs">
                Search: "{searchTerm}"
              </span>
            )}
            {selectedCategory !== 'all' && (
              <span className="px-2 py-1 bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300 rounded-md text-xs">
                Category: {categories.find(c => c.id === selectedCategory)?.name}
              </span>
            )}
            {priorityFilter !== 'all' && (
              <span className="px-2 py-1 bg-orange-100 dark:bg-orange-900/30 text-orange-700 dark:text-orange-300 rounded-md text-xs">
                Priority: {priorityFilter}
              </span>
            )}
          </div>
        )}
      </div>

      {/* Todo Grid */}
      {filteredTodos.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 px-6 text-center">
          <div className="mb-6 opacity-80">
            {getEmptyStateContent().icon}
          </div>
          <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-3">
            {getEmptyStateContent().title}
          </h3>
          <p className="text-gray-600 dark:text-gray-400 mb-8 max-w-md leading-relaxed">
            {getEmptyStateContent().description}
          </p>
          {!searchTerm && viewMode !== 'completed' && (
            <button
              onClick={handleNewTodo}
              className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-green-600 to-blue-600 hover:from-green-700 hover:to-blue-700 text-white rounded-xl transition-all duration-200 font-medium shadow-lg hover:shadow-xl transform hover:scale-105"
            >
              <Plus className="w-5 h-5" />
              Create your first todo
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {filteredTodos.map((todo) => (
            <TodoCard
              key={todo.id}
              todo={todo}
              categories={categories}
              onEdit={handleEditTodo}
              onDelete={onDeleteTodo}
              onToggleComplete={onToggleComplete}
              onTogglePin={onTogglePin}
            />
          ))}
        </div>
      )}

      {/* Results Summary */}
      {filteredTodos.length > 0 && (
        <div className="text-center py-4">
          <p className="text-gray-600 dark:text-gray-400">
            Showing {filteredTodos.length} of {todos.length} todos
            {viewMode !== 'all' && ` in ${viewMode} view`}
          </p>
        </div>
      )}

      {/* Todo Editor Modal */}
      {showEditor && (
        <TodoEditor
          todo={editingTodo}
          onSave={handleSaveTodo}
          onClose={() => {
            setShowEditor(false)
            setEditingTodo(null)
          }}
          categories={categories}
        />
      )}
    </div>
  )
}