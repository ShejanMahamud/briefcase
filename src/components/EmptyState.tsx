import React from 'react'
import { BookOpen, Plus, Search, Star, Archive, Sparkles } from 'lucide-react'

interface EmptyStateProps {
  type: 'no-notes' | 'no-search-results' | 'no-favorites'
  onCreateNote?: () => void
}

export const EmptyState: React.FC<EmptyStateProps> = ({ type, onCreateNote }) => {
  const getContent = () => {
    switch (type) {
      case 'no-notes':
        return {
          icon: <div className="relative">
            <BookOpen className="w-20 h-20 text-gray-300 dark:text-gray-600" />
            <Sparkles className="w-6 h-6 text-blue-500 absolute -top-1 -right-1" />
          </div>,
          title: 'Welcome to NotesApp',
          description: 'Start your journey by creating your first note. Capture ideas, thoughts, and important information all in one place.',
          action: onCreateNote && (
            <button
              onClick={onCreateNote}
              className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white rounded-xl transition-all duration-200 font-medium shadow-lg hover:shadow-xl transform hover:scale-105"
            >
              <Plus className="w-5 h-5" />
              Create your first note
            </button>
          )
        }
      case 'no-search-results':
        return {
          icon: <div className="relative">
            <Search className="w-20 h-20 text-gray-300 dark:text-gray-600" />
            <div className="absolute -bottom-2 -right-2 w-8 h-8 bg-gray-200 dark:bg-gray-700 rounded-full flex items-center justify-center">
              <span className="text-gray-500 dark:text-gray-400 text-sm">?</span>
            </div>
          </div>,
          title: 'No results found',
          description: 'We couldn\'t find any notes matching your search. Try different keywords or browse all notes.',
          action: null
        }
      case 'no-favorites':
        return {
          icon: <div className="relative">
            <Star className="w-20 h-20 text-gray-300 dark:text-gray-600" />
            <div className="absolute -top-2 -right-2 w-6 h-6 bg-yellow-100 dark:bg-yellow-900/30 rounded-full flex items-center justify-center">
              <Star className="w-3 h-3 text-yellow-500 fill-current" />
            </div>
          </div>,
          title: 'No favorite notes yet',
          description: 'Star notes to add them to your favorites for quick access. Your most important notes will appear here.',
          action: null
        }
      default:
        return {
          icon: <BookOpen className="w-20 h-20 text-gray-300 dark:text-gray-600" />,
          title: 'No notes',
          description: 'Nothing to show here.',
          action: null
        }
    }
  }

  const { icon, title, description, action } = getContent()

  return (
    <div className="flex flex-col items-center justify-center py-20 px-6 text-center">
      <div className="mb-6 opacity-80">
        {icon}
      </div>
      <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-3">
        {title}
      </h3>
      <p className="text-gray-600 dark:text-gray-400 mb-8 max-w-md leading-relaxed">
        {description}
      </p>
      {action}
    </div>
  )
}