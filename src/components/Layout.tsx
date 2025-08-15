import React, { useState } from 'react'
import { 
  Search, 
  Plus, 
  Menu, 
  X, 
  Briefcase, 
  Tag, 
  Star, 
  Settings,
  Moon,
  Sun,
  LogOut,
  User,
  Archive,
  Pin,
  Palette,
  Filter,
  Grid3X3,
  List,
  Brain,
  Sparkles,
  CheckSquare,
  FileText,
  Clock,
  CheckCircle2
} from 'lucide-react'
import { signOut } from '../lib/supabase'
import { Category, Todo } from '../lib/supabase'
import { isGeminiConfigured } from '../lib/gemini'

interface LayoutProps {
  children: React.ReactNode
  searchTerm: string
  onSearchChange: (term: string) => void
  selectedCategory: string
  onCategoryChange: (category: string) => void
  showFavorites: boolean
  onToggleFavorites: () => void
  showArchived: boolean
  onToggleArchived: () => void
  onNewNote: () => void
  onNewTodo: () => void
  onManageCategories: () => void
  categories: Category[]
  user: any
  viewMode: 'grid' | 'list'
  onViewModeChange: (mode: 'grid' | 'list') => void
  activeTab: 'notes' | 'todos'
  onTabChange: (tab: 'notes' | 'todos') => void
  todos: Todo[]
  // Todo-specific props for sidebar
  showCompleted?: boolean
  onToggleCompleted?: () => void
  showPending?: boolean
  onTogglePending?: () => void
}

export const Layout: React.FC<LayoutProps> = ({
  children,
  searchTerm,
  onSearchChange,
  selectedCategory,
  onCategoryChange,
  showFavorites,
  onToggleFavorites,
  showArchived,
  onToggleArchived,
  onNewNote,
  onNewTodo,
  onManageCategories,
  categories,
  user,
  viewMode,
  onViewModeChange,
  activeTab,
  onTabChange,
  todos,
  showCompleted = false,
  onToggleCompleted,
  showPending = false,
  onTogglePending
}) => {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [darkMode, setDarkMode] = useState(false)
  const [showUserMenu, setShowUserMenu] = useState(false)

  const toggleDarkMode = () => {
    setDarkMode(!darkMode)
    document.documentElement.classList.toggle('dark')
  }

  const handleSignOut = async () => {
    await signOut()
    setShowUserMenu(false)
  }

  const handleNewItemClick = () => {
    if (activeTab === 'notes') {
      onNewNote()
    } else if (activeTab === 'todos') {
      onNewTodo()
    }
  }

  const getActiveFilter = () => {
    if (activeTab === 'todos') {
      if (showCompleted) return 'Completed Todos'
      if (showPending) return 'Pending Todos'
      if (showFavorites) return 'Favorite Todos'
      if (showArchived) return 'Archived Todos'
      if (selectedCategory !== 'all') {
        const category = categories.find(c => c.id === selectedCategory)
        return category?.name || 'Category'
      }
      return 'All Todos'
    }
    if (showFavorites) return 'Favorites'
    if (showArchived) return 'Archived'
    if (selectedCategory !== 'all') {
      const category = categories.find(c => c.id === selectedCategory)
      return category?.name || 'Category'
    }
    return 'All Notes'
  }

  // Calculate todo stats for sidebar
  const todoStats = {
    total: todos.length,
    completed: todos.filter(t => t.is_completed).length,
    pending: todos.filter(t => !t.is_completed).length,
    favorites: todos.filter(t => t.is_favorite).length,
    archived: todos.filter(t => t.is_archived).length
  }

  return (
    <div className={`min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800 ${darkMode ? 'dark' : ''}`}>
      {/* Header */}
      <header className="sticky top-0 z-40 bg-white/80 dark:bg-gray-900/80 backdrop-blur-xl border-b border-gray-200/50 dark:border-gray-700/50">
        <div className="flex items-center justify-between px-4 lg:px-6 py-4">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="p-2 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-800 transition-all duration-200 lg:hidden"
            >
              <Menu className="w-5 h-5 text-gray-600 dark:text-gray-300" />
            </button>
            <div className="flex items-center gap-3">
              <div className="p-2 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl">
                <Briefcase className="w-6 h-6 text-white" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="text-xl font-bold bg-gradient-to-r from-gray-900 to-gray-600 dark:from-white dark:to-gray-300 bg-clip-text text-transparent">
                    Briefcase
                  </h1>
                  {isGeminiConfigured() && (
                    <div className="flex items-center gap-1 px-2 py-1 bg-gradient-to-r from-purple-100 to-pink-100 dark:from-purple-900/30 dark:to-pink-900/30 rounded-full">
                      <Sparkles className="w-3 h-3 text-purple-600 dark:text-purple-400" />
                      <span className="text-xs font-medium text-purple-700 dark:text-purple-300">AI</span>
                    </div>
                  )}
                </div>
                <p className="text-xs text-gray-500 dark:text-gray-400 hidden sm:block">
                  Professional note taking & task management
                </p>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* Tab Switcher */}
            <div className="hidden sm:flex items-center bg-gray-100 dark:bg-gray-800 rounded-xl p-1">
              <button
                onClick={() => onTabChange('notes')}
                className={`flex items-center gap-2 px-3 py-2 rounded-lg transition-all duration-200 text-sm font-medium ${
                  activeTab === 'notes'
                    ? 'bg-white dark:bg-gray-700 text-blue-600 shadow-sm'
                    : 'text-gray-500 hover:text-gray-700 dark:hover:text-gray-300'
                }`}
              >
                <FileText className="w-4 h-4" />
                Notes
              </button>
              <button
                onClick={() => onTabChange('todos')}
                className={`flex items-center gap-2 px-3 py-2 rounded-lg transition-all duration-200 text-sm font-medium ${
                  activeTab === 'todos'
                    ? 'bg-white dark:bg-gray-700 text-green-600 shadow-sm'
                    : 'text-gray-500 hover:text-gray-700 dark:hover:text-gray-300'
                }`}
              >
                <CheckSquare className="w-4 h-4" />
                Todos
              </button>
            </div>

            {/* Search */}
            <div className="relative hidden sm:block">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                placeholder={`Search ${activeTab}...`}
                value={searchTerm}
                onChange={(e) => onSearchChange(e.target.value)}
                className="pl-10 pr-4 py-2.5 w-64 lg:w-80 border border-gray-200 dark:border-gray-700 rounded-xl focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 transition-all duration-200"
              />
            </div>

            {/* View Mode Toggle - Only for notes */}
            {activeTab === 'notes' && (
              <div className="hidden md:flex items-center bg-gray-100 dark:bg-gray-800 rounded-xl p-1">
                <button
                  onClick={() => onViewModeChange('grid')}
                  className={`p-2 rounded-lg transition-all duration-200 ${
                    viewMode === 'grid'
                      ? 'bg-white dark:bg-gray-700 text-blue-600 shadow-sm'
                      : 'text-gray-500 hover:text-gray-700 dark:hover:text-gray-300'
                  }`}
                >
                  <Grid3X3 className="w-4 h-4" />
                </button>
                <button
                  onClick={() => onViewModeChange('list')}
                  className={`p-2 rounded-lg transition-all duration-200 ${
                    viewMode === 'list'
                      ? 'bg-white dark:bg-gray-700 text-blue-600 shadow-sm'
                      : 'text-gray-500 hover:text-gray-700 dark:hover:text-gray-300'
                  }`}
                >
                  <List className="w-4 h-4" />
                </button>
              </div>
            )}

            {/* Dark Mode Toggle */}
            <button
              onClick={toggleDarkMode}
              className="p-2.5 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-800 transition-all duration-200"
            >
              {darkMode ? (
                <Sun className="w-5 h-5 text-yellow-500" />
              ) : (
                <Moon className="w-5 h-5 text-gray-600" />
              )}
            </button>

            {/* New Item Button */}
            <button
              onClick={handleNewItemClick}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl transition-all duration-200 font-medium shadow-lg hover:shadow-xl transform hover:scale-105 ${
                activeTab === 'notes'
                  ? 'bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white'
                  : 'bg-gradient-to-r from-green-600 to-blue-600 hover:from-green-700 hover:to-blue-700 text-white'
              }`}
            >
              <Plus className="w-4 h-4" />
              <span className="hidden sm:inline">
                {activeTab === 'notes' ? 'New Note' : 'New Todo'}
              </span>
            </button>

            {/* User Menu */}
            <div className="relative">
              <button 
                onClick={() => setShowUserMenu(!showUserMenu)}
                className="flex items-center gap-2 p-2 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-800 transition-all duration-200"
              >
                <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
                  <User className="w-4 h-4 text-white" />
                </div>
              </button>
              
              {showUserMenu && (
                <div className="absolute right-0 mt-2 w-64 bg-white dark:bg-gray-800 rounded-xl shadow-xl border border-gray-200 dark:border-gray-700 py-2 z-50 animate-scale-in">
                  <div className="px-4 py-3 border-b border-gray-200 dark:border-gray-700">
                    <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
                      {user?.email}
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      Signed in
                    </p>
                  </div>
                  {!isGeminiConfigured() && (
                    <div className="px-4 py-3 border-b border-gray-200 dark:border-gray-700">
                      <div className="flex items-center gap-2 mb-1">
                        <Brain className="w-4 h-4 text-purple-600" />
                        <span className="text-sm font-medium text-gray-900 dark:text-white">AI Features</span>
                      </div>
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        Add VITE_GEMINI_API_KEY to enable AI assistance
                      </p>
                    </div>
                  )}
                  <button
                    onClick={handleSignOut}
                    className="w-full flex items-center gap-3 px-4 py-2 text-left text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                  >
                    <LogOut className="w-4 h-4" />
                    Sign Out
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Mobile Search & Tab Switcher */}
        <div className="px-4 pb-4 sm:hidden space-y-3">
          {/* Tab Switcher */}
          <div className="flex items-center bg-gray-100 dark:bg-gray-800 rounded-xl p-1">
            <button
              onClick={() => onTabChange('notes')}
              className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-lg transition-all duration-200 text-sm font-medium ${
                activeTab === 'notes'
                  ? 'bg-white dark:bg-gray-700 text-blue-600 shadow-sm'
                  : 'text-gray-500'
              }`}
            >
              <FileText className="w-4 h-4" />
              Notes
            </button>
            <button
              onClick={() => onTabChange('todos')}
              className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-lg transition-all duration-200 text-sm font-medium ${
                activeTab === 'todos'
                  ? 'bg-white dark:bg-gray-700 text-green-600 shadow-sm'
                  : 'text-gray-500'
              }`}
            >
              <CheckSquare className="w-4 h-4" />
              Todos
            </button>
          </div>

          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder={`Search ${activeTab}...`}
              value={searchTerm}
              onChange={(e) => onSearchChange(e.target.value)}
              className="pl-10 pr-4 py-2.5 w-full border border-gray-200 dark:border-gray-700 rounded-xl focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400"
            />
          </div>
        </div>
      </header>

      <div className="flex h-[calc(100vh-theme(spacing.20))]">
        {/* Sidebar - Show for both notes and todos */}
        <aside className={`fixed inset-y-0 left-0 z-50 w-72 bg-white/80 dark:bg-gray-900/80 backdrop-blur-xl border-r border-gray-200/50 dark:border-gray-700/50 transform transition-transform duration-300 ease-in-out lg:relative lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}>
          <div className="flex flex-col h-full">
            <div className="flex items-center justify-between p-6 border-b border-gray-200/50 dark:border-gray-700/50 lg:hidden">
              <h2 className="font-semibold text-gray-900 dark:text-white">Navigation</h2>
              <button
                onClick={() => setSidebarOpen(false)}
                className="p-2 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
              >
                <X className="w-5 h-5 text-gray-600 dark:text-gray-300" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto">
              <nav className="p-6 space-y-2">
                {/* Active Filter Indicator */}
                <div className="mb-6 p-4 bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-900/20 dark:to-purple-900/20 rounded-xl border border-blue-200/50 dark:border-blue-800/50">
                  <div className="flex items-center gap-2 mb-1">
                    <Filter className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                    <span className="text-sm font-medium text-blue-600 dark:text-blue-400">Active Filter</span>
                  </div>
                  <p className="text-sm text-gray-700 dark:text-gray-300">{getActiveFilter()}</p>
                </div>

                {/* Navigation based on active tab */}
                {activeTab === 'notes' ? (
                  <>
                    {/* Notes Navigation */}
                    <button
                      onClick={() => {
                        onCategoryChange('all')
                        if (showFavorites) onToggleFavorites()
                        if (showArchived) onToggleArchived()
                        setSidebarOpen(false)
                      }}
                      className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 text-left group ${
                        selectedCategory === 'all' && !showFavorites && !showArchived
                          ? 'bg-gradient-to-r from-blue-500 to-purple-600 text-white shadow-lg'
                          : 'hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-700 dark:text-gray-300'
                      }`}
                    >
                      <FileText className="w-5 h-5" />
                      <span className="font-medium">All Notes</span>
                      <div className="ml-auto w-2 h-2 rounded-full bg-current opacity-0 group-hover:opacity-100 transition-opacity" />
                    </button>

                    <button
                      onClick={() => {
                        onToggleFavorites()
                        if (showArchived) onToggleArchived()
                        setSidebarOpen(false)
                      }}
                      className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 text-left group ${
                        showFavorites
                          ? 'bg-gradient-to-r from-yellow-500 to-orange-500 text-white shadow-lg'
                          : 'hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-700 dark:text-gray-300'
                      }`}
                    >
                      <Star className="w-5 h-5" />
                      <span className="font-medium">Favorites</span>
                      <div className="ml-auto w-2 h-2 rounded-full bg-current opacity-0 group-hover:opacity-100 transition-opacity" />
                    </button>

                    <button
                      onClick={() => {
                        onToggleArchived()
                        if (showFavorites) onToggleFavorites()
                        setSidebarOpen(false)
                      }}
                      className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 text-left group ${
                        showArchived
                          ? 'bg-gradient-to-r from-gray-500 to-gray-600 text-white shadow-lg'
                          : 'hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-700 dark:text-gray-300'
                      }`}
                    >
                      <Archive className="w-5 h-5" />
                      <span className="font-medium">Archived</span>
                      <div className="ml-auto w-2 h-2 rounded-full bg-current opacity-0 group-hover:opacity-100 transition-opacity" />
                    </button>
                  </>
                ) : (
                  <>
                    {/* Todos Navigation */}
                    <button
                      onClick={() => {
                        onCategoryChange('all')
                        if (onToggleCompleted && showCompleted) onToggleCompleted()
                        if (onTogglePending && showPending) onTogglePending()
                        if (showFavorites) onToggleFavorites()
                        if (showArchived) onToggleArchived()
                        setSidebarOpen(false)
                      }}
                      className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 text-left group ${
                        selectedCategory === 'all' && !showCompleted && !showPending && !showFavorites && !showArchived
                          ? 'bg-gradient-to-r from-blue-500 to-purple-600 text-white shadow-lg'
                          : 'hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-700 dark:text-gray-300'
                      }`}
                    >
                      <CheckSquare className="w-5 h-5" />
                      <span className="font-medium">All Todos</span>
                      <span className="ml-auto text-xs bg-current/20 px-2 py-1 rounded-full">
                        {todoStats.total}
                      </span>
                    </button>

                    <button
                      onClick={() => {
                        if (onTogglePending) onTogglePending()
                        if (onToggleCompleted && showCompleted) onToggleCompleted()
                        if (showFavorites) onToggleFavorites()
                        if (showArchived) onToggleArchived()
                        setSidebarOpen(false)
                      }}
                      className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 text-left group ${
                        showPending
                          ? 'bg-gradient-to-r from-orange-500 to-yellow-500 text-white shadow-lg'
                          : 'hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-700 dark:text-gray-300'
                      }`}
                    >
                      <Clock className="w-5 h-5" />
                      <span className="font-medium">Pending</span>
                      <span className="ml-auto text-xs bg-current/20 px-2 py-1 rounded-full">
                        {todoStats.pending}
                      </span>
                    </button>

                    <button
                      onClick={() => {
                        if (onToggleCompleted) onToggleCompleted()
                        if (onTogglePending && showPending) onTogglePending()
                        if (showFavorites) onToggleFavorites()
                        if (showArchived) onToggleArchived()
                        setSidebarOpen(false)
                      }}
                      className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 text-left group ${
                        showCompleted
                          ? 'bg-gradient-to-r from-green-500 to-emerald-500 text-white shadow-lg'
                          : 'hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-700 dark:text-gray-300'
                      }`}
                    >
                      <CheckCircle2 className="w-5 h-5" />
                      <span className="font-medium">Completed</span>
                      <span className="ml-auto text-xs bg-current/20 px-2 py-1 rounded-full">
                        {todoStats.completed}
                      </span>
                    </button>

                    <button
                      onClick={() => {
                        onToggleFavorites()
                        if (onToggleCompleted && showCompleted) onToggleCompleted()
                        if (onTogglePending && showPending) onTogglePending()
                        if (showArchived) onToggleArchived()
                        setSidebarOpen(false)
                      }}
                      className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 text-left group ${
                        showFavorites
                          ? 'bg-gradient-to-r from-yellow-500 to-orange-500 text-white shadow-lg'
                          : 'hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-700 dark:text-gray-300'
                      }`}
                    >
                      <Star className="w-5 h-5" />
                      <span className="font-medium">Favorites</span>
                      <span className="ml-auto text-xs bg-current/20 px-2 py-1 rounded-full">
                        {todoStats.favorites}
                      </span>
                    </button>

                    <button
                      onClick={() => {
                        onToggleArchived()
                        if (onToggleCompleted && showCompleted) onToggleCompleted()
                        if (onTogglePending && showPending) onTogglePending()
                        if (showFavorites) onToggleFavorites()
                        setSidebarOpen(false)
                      }}
                      className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 text-left group ${
                        showArchived
                          ? 'bg-gradient-to-r from-gray-500 to-gray-600 text-white shadow-lg'
                          : 'hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-700 dark:text-gray-300'
                      }`}
                    >
                      <Archive className="w-5 h-5" />
                      <span className="font-medium">Archived</span>
                      <span className="ml-auto text-xs bg-current/20 px-2 py-1 rounded-full">
                        {todoStats.archived}
                      </span>
                    </button>
                  </>
                )}

                {/* Categories Section */}
                <div className="pt-6">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="px-4 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                      Categories
                    </h3>
                    <button
                      onClick={onManageCategories}
                      className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
                      title="Manage Categories"
                    >
                      <Palette className="w-4 h-4" />
                    </button>
                  </div>
                  
                  {/* Scrollable Categories Container */}
                  <div className="max-h-64 overflow-y-auto scrollbar-thin scrollbar-thumb-gray-300 dark:scrollbar-thumb-gray-600 scrollbar-track-transparent">
                    <div className="space-y-1 pr-2">
                      {categories.length === 0 ? (
                        <div className="px-4 py-8 text-center">
                          <Palette className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                          <p className="text-sm text-gray-500 dark:text-gray-400 mb-3">No categories yet</p>
                          <button
                            onClick={onManageCategories}
                            className="text-xs text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300 font-medium"
                          >
                            Create your first category
                          </button>
                        </div>
                      ) : (
                        categories.map((category) => (
                          <button
                            key={category.id}
                            onClick={() => {
                              onCategoryChange(category.id)
                              if (showFavorites) onToggleFavorites()
                              if (showArchived) onToggleArchived()
                              if (onToggleCompleted && showCompleted) onToggleCompleted()
                              if (onTogglePending && showPending) onTogglePending()
                              setSidebarOpen(false)
                            }}
                            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 text-left group ${
                              selectedCategory === category.id
                                ? 'bg-gradient-to-r from-blue-500 to-purple-600 text-white shadow-lg'
                                : 'hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-700 dark:text-gray-300'
                            }`}
                          >
                            <div 
                              className="w-4 h-4 rounded-full shadow-sm flex-shrink-0" 
                              style={{ backgroundColor: selectedCategory === category.id ? 'rgba(255,255,255,0.8)' : category.color }}
                            />
                            <span className="font-medium truncate">{category.name}</span>
                            <div className="ml-auto w-2 h-2 rounded-full bg-current opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0" />
                          </button>
                        ))
                      )}
                    </div>
                  </div>
                </div>
              </nav>
            </div>
          </div>
        </aside>

        {/* Overlay */}
        {sidebarOpen && (
          <div
            className="fixed inset-0 bg-black/20 backdrop-blur-sm z-40 lg:hidden"
            onClick={() => setSidebarOpen(false)}
          />
        )}

        {/* Main Content with Scrollbar */}
        <main className="flex-1 overflow-y-auto scrollbar-thin scrollbar-thumb-gray-300 dark:scrollbar-thumb-gray-600 scrollbar-track-transparent">
          <div className="p-6 lg:p-8">
            <div className="max-w-7xl mx-auto">
              {children}
            </div>
          </div>
        </main>
      </div>
    </div>
  )
}