import React, { useState } from 'react'
import { format } from 'date-fns'
import { X, Edit, Star, Pin, Archive, Tag, Clock, FileText, Calendar, User, Sparkles, Eye, Code } from 'lucide-react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import rehypeHighlight from 'rehype-highlight'
import { Note, Category } from '../lib/supabase'

interface NoteViewerProps {
  note: Note
  categories: Category[]
  onClose: () => void
  onEdit: () => void
  onToggleFavorite: (id: string) => void
  onTogglePin: (id: string) => void
  onToggleArchive: (id: string) => void
}

export const NoteViewer: React.FC<NoteViewerProps> = ({
  note,
  categories,
  onClose,
  onEdit,
  onToggleFavorite,
  onTogglePin,
  onToggleArchive
}) => {
  const [viewMode, setViewMode] = useState<'text' | 'markdown'>('text')
  const [localNote, setLocalNote] = useState(note)

  const stripHtml = (html: string) => {
    const tmp = document.createElement('div')
    tmp.innerHTML = html
    return tmp.textContent || tmp.innerText || ''
  }

  const getCategory = () => {
    return categories.find(cat => cat.id === localNote.category_id)
  }

  const category = getCategory()

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'from-red-500 to-pink-500'
      case 'medium': return 'from-yellow-500 to-orange-500'
      case 'low': return 'from-green-500 to-emerald-500'
      default: return 'from-gray-500 to-gray-600'
    }
  }

  const plainTextContent = stripHtml(localNote.content)

  const handleToggleFavorite = async () => {
    // Optimistically update local state
    setLocalNote(prev => ({ ...prev, is_favorite: !prev.is_favorite }))
    // Call the parent handler
    onToggleFavorite(localNote.id)
  }

  const handleTogglePin = async () => {
    // Optimistically update local state
    setLocalNote(prev => ({ ...prev, is_pinned: !prev.is_pinned }))
    // Call the parent handler
    onTogglePin(localNote.id)
  }

  const handleToggleArchive = async () => {
    // Optimistically update local state
    setLocalNote(prev => ({ ...prev, is_archived: !prev.is_archived }))
    // Call the parent handler
    onToggleArchive(localNote.id)
  }

  // Update local state when note prop changes
  React.useEffect(() => {
    setLocalNote(note)
  }, [note])

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
      <div className="bg-white/95 dark:bg-gray-900/95 backdrop-blur-xl rounded-2xl shadow-2xl w-full max-w-5xl max-h-[90vh] overflow-hidden border border-gray-200/50 dark:border-gray-700/50">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200/50 dark:border-gray-700/50 bg-gradient-to-r from-blue-50/50 to-purple-50/50 dark:from-blue-900/20 dark:to-purple-900/20">
          <div className="flex items-center gap-4 flex-1 min-w-0">
            <div className="p-2 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2 mb-1">
                {localNote.is_pinned && (
                  <Pin className="w-4 h-4 text-blue-600 flex-shrink-0" />
                )}
                <h1 className="text-2xl font-bold text-gray-900 dark:text-white truncate">
                  {localNote.title || 'Untitled Note'}
                </h1>
              </div>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Last updated {format(new Date(localNote.updated_at), 'MMM d, yyyy \'at\' h:mm a')}
              </p>
            </div>
          </div>
          
          <div className="flex items-center gap-2 ml-4">
            {/* View Mode Toggle */}
            <div className="flex items-center bg-gray-100 dark:bg-gray-800 rounded-xl p-1 mr-2">
              <button
                onClick={() => setViewMode('text')}
                className={`flex items-center gap-2 px-3 py-2 rounded-lg transition-all duration-200 text-sm font-medium ${
                  viewMode === 'text'
                    ? 'bg-white dark:bg-gray-700 text-blue-600 shadow-sm'
                    : 'text-gray-500 hover:text-gray-700 dark:hover:text-gray-300'
                }`}
              >
                <Eye className="w-4 h-4" />
                Text
              </button>
              <button
                onClick={() => setViewMode('markdown')}
                className={`flex items-center gap-2 px-3 py-2 rounded-lg transition-all duration-200 text-sm font-medium ${
                  viewMode === 'markdown'
                    ? 'bg-white dark:bg-gray-700 text-blue-600 shadow-sm'
                    : 'text-gray-500 hover:text-gray-700 dark:hover:text-gray-300'
                }`}
              >
                <Code className="w-4 h-4" />
                Markdown
              </button>
            </div>

            <button
              onClick={handleTogglePin}
              className={`p-2.5 rounded-xl transition-all duration-200 ${
                localNote.is_pinned
                  ? 'text-blue-600 bg-blue-100 dark:bg-blue-900/30 shadow-sm'
                  : 'text-gray-400 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20'
              }`}
              title={localNote.is_pinned ? 'Unpin note' : 'Pin note'}
            >
              <Pin className="w-5 h-5" />
            </button>
            
            <button
              onClick={handleToggleFavorite}
              className={`p-2.5 rounded-xl transition-all duration-200 ${
                localNote.is_favorite
                  ? 'text-yellow-500 bg-yellow-100 dark:bg-yellow-900/30 shadow-sm'
                  : 'text-gray-400 hover:text-yellow-500 hover:bg-yellow-50 dark:hover:bg-yellow-900/20'
              }`}
              title={localNote.is_favorite ? 'Remove from favorites' : 'Add to favorites'}
            >
              <Star className={`w-5 h-5 ${localNote.is_favorite ? 'fill-current' : ''}`} />
            </button>
            
            <button
              onClick={handleToggleArchive}
              className={`p-2.5 rounded-xl transition-all duration-200 ${
                localNote.is_archived
                  ? 'text-orange-600 bg-orange-100 dark:bg-orange-900/30 shadow-sm'
                  : 'text-gray-400 hover:text-orange-600 hover:bg-orange-50 dark:hover:bg-orange-900/20'
              }`}
              title={localNote.is_archived ? 'Unarchive note' : 'Archive note'}
            >
              <Archive className="w-5 h-5" />
            </button>
            
            <div className="w-px h-6 bg-gray-300 dark:bg-gray-600 mx-2" />
            
            <button
              onClick={onEdit}
              className="flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white rounded-xl transition-all duration-200 font-medium shadow-lg hover:shadow-xl transform hover:scale-105"
            >
              <Edit className="w-4 h-4" />
              Edit Note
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

            {/* Priority */}
            <div className={`px-4 py-2 rounded-xl text-sm font-medium text-white bg-gradient-to-r ${getPriorityColor(localNote.priority)} shadow-sm`}>
              {localNote.priority.charAt(0).toUpperCase() + localNote.priority.slice(1)} Priority
            </div>

            {/* Tags */}
            {localNote.tags && localNote.tags.length > 0 && (
              <div className="flex items-center gap-2">
                <Tag className="w-4 h-4 text-gray-500" />
                <div className="flex flex-wrap gap-2">
                  {localNote.tags.map((tag) => (
                    <span
                      key={tag}
                      className="px-3 py-1 bg-gradient-to-r from-blue-100 to-purple-100 dark:from-blue-900/30 dark:to-purple-900/30 text-blue-700 dark:text-blue-300 rounded-lg text-sm border border-blue-200/50 dark:border-blue-800/50"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Stats */}
            <div className="flex items-center gap-6 text-sm text-gray-500 dark:text-gray-400 ml-auto">
              <div className="flex items-center gap-1.5">
                <FileText className="w-4 h-4" />
                <span>{localNote.word_count} words</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Clock className="w-4 h-4" />
                <span>{localNote.reading_time} min read</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Calendar className="w-4 h-4" />
                <span>{format(new Date(localNote.created_at), 'MMM d, yyyy')}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="p-8 overflow-y-auto max-h-[calc(90vh-240px)]">
          <div className="max-w-4xl mx-auto">
            {viewMode === 'text' ? (
              <div 
                className="prose prose-lg prose-gray dark:prose-invert max-w-none text-gray-900 dark:text-white leading-relaxed"
                style={{ 
                  fontSize: '17px', 
                  lineHeight: '1.7',
                  fontFamily: 'ui-sans-serif, system-ui, sans-serif'
                }}
              >
                {plainTextContent || (
                  <div className="text-center py-12">
                    <FileText className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                    <p className="text-gray-500 dark:text-gray-400 text-lg">No content in this note</p>
                    <button
                      onClick={onEdit}
                      className="mt-4 text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300 font-medium"
                    >
                      Add some content →
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="markdown-content">
                {plainTextContent ? (
                  <ReactMarkdown
                    remarkPlugins={[remarkGfm]}
                    rehypePlugins={[rehypeHighlight]}
                    className="prose prose-lg prose-gray dark:prose-invert max-w-none"
                    components={{
                      // Custom styling for markdown elements
                      h1: ({ children }) => (
                        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-6 mt-8 first:mt-0 border-b border-gray-200 dark:border-gray-700 pb-2">
                          {children}
                        </h1>
                      ),
                      h2: ({ children }) => (
                        <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-4 mt-6 first:mt-0">
                          {children}
                        </h2>
                      ),
                      h3: ({ children }) => (
                        <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-3 mt-5 first:mt-0">
                          {children}
                        </h3>
                      ),
                      p: ({ children }) => (
                        <p className="text-gray-700 dark:text-gray-300 mb-4 leading-relaxed">
                          {children}
                        </p>
                      ),
                      blockquote: ({ children }) => (
                        <blockquote className="border-l-4 border-blue-500 pl-4 py-2 my-4 bg-blue-50 dark:bg-blue-900/20 rounded-r-lg">
                          <div className="text-gray-700 dark:text-gray-300 italic">
                            {children}
                          </div>
                        </blockquote>
                      ),
                      code: ({ inline, children, ...props }) => (
                        inline ? (
                          <code className="bg-gray-100 dark:bg-gray-800 px-1.5 py-0.5 rounded text-sm font-mono text-gray-900 dark:text-gray-100" {...props}>
                            {children}
                          </code>
                        ) : (
                          <code className="block bg-gray-100 dark:bg-gray-800 p-4 rounded-lg text-sm font-mono text-gray-900 dark:text-gray-100 overflow-x-auto" {...props}>
                            {children}
                          </code>
                        )
                      ),
                      pre: ({ children }) => (
                        <pre className="bg-gray-100 dark:bg-gray-800 p-4 rounded-lg overflow-x-auto my-4 border border-gray-200 dark:border-gray-700">
                          {children}
                        </pre>
                      ),
                      ul: ({ children }) => (
                        <ul className="list-disc list-inside mb-4 space-y-1 text-gray-700 dark:text-gray-300">
                          {children}
                        </ul>
                      ),
                      ol: ({ children }) => (
                        <ol className="list-decimal list-inside mb-4 space-y-1 text-gray-700 dark:text-gray-300">
                          {children}
                        </ol>
                      ),
                      li: ({ children }) => (
                        <li className="text-gray-700 dark:text-gray-300">
                          {children}
                        </li>
                      ),
                      table: ({ children }) => (
                        <div className="overflow-x-auto my-4">
                          <table className="min-w-full border border-gray-200 dark:border-gray-700 rounded-lg">
                            {children}
                          </table>
                        </div>
                      ),
                      th: ({ children }) => (
                        <th className="border border-gray-200 dark:border-gray-700 px-4 py-2 bg-gray-50 dark:bg-gray-800 text-left font-semibold text-gray-900 dark:text-white">
                          {children}
                        </th>
                      ),
                      td: ({ children }) => (
                        <td className="border border-gray-200 dark:border-gray-700 px-4 py-2 text-gray-700 dark:text-gray-300">
                          {children}
                        </td>
                      ),
                      a: ({ children, href }) => (
                        <a 
                          href={href} 
                          className="text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 underline"
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          {children}
                        </a>
                      ),
                      strong: ({ children }) => (
                        <strong className="font-semibold text-gray-900 dark:text-white">
                          {children}
                        </strong>
                      ),
                      em: ({ children }) => (
                        <em className="italic text-gray-700 dark:text-gray-300">
                          {children}
                        </em>
                      )
                    }}
                  >
                    {plainTextContent}
                  </ReactMarkdown>
                ) : (
                  <div className="text-center py-12">
                    <Code className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                    <p className="text-gray-500 dark:text-gray-400 text-lg">No content to render as markdown</p>
                    <button
                      onClick={onEdit}
                      className="mt-4 text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300 font-medium"
                    >
                      Add some content →
                    </button>
                  </div>
                )}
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
                <span>Version {localNote.version}</span>
              </div>
              {localNote.is_encrypted && (
                <span className="px-2 py-1 bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300 rounded-full text-xs">
                  Encrypted
                </span>
              )}
              <div className="flex items-center gap-2">
                {viewMode === 'markdown' ? <Code className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                <span>{viewMode === 'markdown' ? 'Markdown View' : 'Text View'}</span>
              </div>
            </div>
            <div>
              Created {format(new Date(localNote.created_at), 'MMM d, yyyy \'at\' h:mm a')}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}