import React from 'react'
import { format } from 'date-fns'
import { Star, Tag, Edit, Trash2, BookOpen, Pin, Archive, Clock, FileText, Eye, MoreHorizontal } from 'lucide-react'
import { Note, Category } from '../lib/supabase'

interface NoteListItemProps {
  note: Note
  categories: Category[]
  onEdit: (note: Note) => void
  onView: (note: Note) => void
  onDelete: (id: string) => void
  onToggleFavorite: (id: string) => void
  onTogglePin: (id: string) => void
  onToggleArchive: (id: string) => void
}

export const NoteListItem: React.FC<NoteListItemProps> = ({
  note,
  categories,
  onEdit,
  onView,
  onDelete,
  onToggleFavorite,
  onTogglePin,
  onToggleArchive
}) => {
  const stripHtml = (html: string) => {
    const tmp = document.createElement('div')
    tmp.innerHTML = html
    return tmp.textContent || tmp.innerText || ''
  }

  const getPreview = (content: string) => {
    const text = stripHtml(content)
    return text.length > 200 ? text.substring(0, 200) + '...' : text
  }

  const getCategory = () => {
    return categories.find(cat => cat.id === note.category_id)
  }

  const category = getCategory()

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'text-red-600 bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800'
      case 'medium': return 'text-yellow-600 bg-yellow-50 dark:bg-yellow-900/20 border-yellow-200 dark:border-yellow-800'
      case 'low': return 'text-green-600 bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800'
      default: return 'text-gray-600 bg-gray-50 dark:bg-gray-900/20 border-gray-200 dark:border-gray-800'
    }
  }

  return (
    <div className={`group relative bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm rounded-xl shadow-sm border border-gray-200/50 dark:border-gray-700/50 hover:shadow-lg hover:shadow-blue-500/5 transition-all duration-300 ${
      note.is_pinned ? 'ring-2 ring-blue-500/20 shadow-blue-500/10' : ''
    }`}>
      <div className="p-6">
        <div className="flex items-start gap-4">
          {/* Pin Indicator */}
          {note.is_pinned && (
            <div className="flex-shrink-0 w-6 h-6 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center shadow-sm">
              <Pin className="w-3 h-3 text-white" />
            </div>
          )}

          {/* Content */}
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between mb-3">
              <h3 
                className="text-lg font-semibold text-gray-900 dark:text-white line-clamp-1 cursor-pointer hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
                onClick={() => onView(note)}
              >
                {note.title || 'Untitled Note'}
              </h3>
              
              {/* Quick Actions */}
              <div className="flex items-center gap-1 ml-3 opacity-0 group-hover:opacity-100 transition-all duration-200">
                <button
                  onClick={() => onToggleFavorite(note.id)}
                  className={`p-2 rounded-lg transition-all duration-200 ${
                    note.is_favorite
                      ? 'text-yellow-500 bg-yellow-50 dark:bg-yellow-900/20'
                      : 'text-gray-400 hover:text-yellow-500 hover:bg-yellow-50 dark:hover:bg-yellow-900/20'
                  }`}
                  title={note.is_favorite ? 'Remove from favorites' : 'Add to favorites'}
                >
                  <Star className={`w-4 h-4 ${note.is_favorite ? 'fill-current' : ''}`} />
                </button>
                
                <div className="relative group/menu">
                  <button className="p-2 rounded-lg text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition-all duration-200">
                    <MoreHorizontal className="w-4 h-4" />
                  </button>
                  
                  {/* Dropdown Menu */}
                  <div className="absolute right-0 top-full mt-1 w-40 bg-white dark:bg-gray-800 rounded-xl shadow-xl border border-gray-200 dark:border-gray-700 py-2 opacity-0 invisible group-hover/menu:opacity-100 group-hover/menu:visible transition-all duration-200 z-10">
                    <button
                      onClick={() => onView(note)}
                      className="w-full flex items-center gap-2 px-3 py-2 text-left text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                    >
                      <Eye className="w-4 h-4" />
                      View
                    </button>
                    <button
                      onClick={() => onEdit(note)}
                      className="w-full flex items-center gap-2 px-3 py-2 text-left text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                    >
                      <Edit className="w-4 h-4" />
                      Edit
                    </button>
                    <button
                      onClick={() => onTogglePin(note.id)}
                      className="w-full flex items-center gap-2 px-3 py-2 text-left text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                    >
                      <Pin className="w-4 h-4" />
                      {note.is_pinned ? 'Unpin' : 'Pin'}
                    </button>
                    <button
                      onClick={() => onToggleArchive(note.id)}
                      className="w-full flex items-center gap-2 px-3 py-2 text-left text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                    >
                      <Archive className="w-4 h-4" />
                      {note.is_archived ? 'Unarchive' : 'Archive'}
                    </button>
                    <hr className="my-1 border-gray-200 dark:border-gray-700" />
                    <button
                      onClick={() => onDelete(note.id)}
                      className="w-full flex items-center gap-2 px-3 py-2 text-left text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Content Preview */}
            <p 
              className="text-gray-600 dark:text-gray-300 text-sm leading-relaxed mb-4 cursor-pointer hover:text-gray-800 dark:hover:text-gray-200 transition-colors line-clamp-2"
              onClick={() => onView(note)}
            >
              {getPreview(note.content) || 'No content'}
            </p>

            {/* Metadata Row */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3 flex-wrap">
                {category && (
                  <div className="flex items-center gap-1.5 px-2.5 py-1 bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-900/20 dark:to-purple-900/20 border border-blue-200/50 dark:border-blue-800/50 rounded-lg">
                    <div 
                      className="w-2.5 h-2.5 rounded-full shadow-sm" 
                      style={{ backgroundColor: category.color }}
                    />
                    <span className="text-xs font-medium text-blue-700 dark:text-blue-300">
                      {category.name}
                    </span>
                  </div>
                )}
                
                {note.tags && note.tags.length > 0 && (
                  <div className="flex items-center gap-1 px-2.5 py-1 bg-gray-100 dark:bg-gray-700 rounded-lg">
                    <Tag className="w-3 h-3 text-gray-500" />
                    <span className="text-xs font-medium text-gray-600 dark:text-gray-300">
                      {note.tags.length}
                    </span>
                  </div>
                )}
                
                <div className={`px-2.5 py-1 rounded-lg border text-xs font-medium ${getPriorityColor(note.priority)}`}>
                  {note.priority}
                </div>
              </div>

              <div className="flex items-center gap-4 text-xs text-gray-500 dark:text-gray-400">
                <div className="flex items-center gap-1">
                  <FileText className="w-3 h-3" />
                  <span>{note.word_count}</span>
                </div>
                <div className="flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  <span>{note.reading_time}m</span>
                </div>
                <span className="font-medium">
                  {format(new Date(note.updated_at), 'MMM d')}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Hover Overlay */}
      <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 to-purple-500/5 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />
    </div>
  )
}