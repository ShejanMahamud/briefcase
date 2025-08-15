import React, { useState, useEffect } from 'react'
import { X, Save, Star, Tag, BookOpen, Pin, Archive, AlertCircle, Sparkles, Wand2, Brain, Eye, Code } from 'lucide-react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import rehypeHighlight from 'rehype-highlight'
import { Note, Category } from '../lib/supabase'
import { AIAssistant } from './AIAssistant'
import { generateNoteTitle, generateNoteTags, isGeminiConfigured } from '../lib/gemini'

interface NoteEditorProps {
  note?: Note
  onSave: (noteData: any) => Promise<void>
  onClose: () => void
  categories: Category[]
}

export const NoteEditor: React.FC<NoteEditorProps> = ({
  note,
  onSave,
  onClose,
  categories
}) => {
  const [title, setTitle] = useState(note?.title || '')
  const [content, setContent] = useState(note?.content || '')
  const [categoryId, setCategoryId] = useState(note?.category_id || '')
  const [tags, setTags] = useState<string[]>(note?.tags || [])
  const [tagInput, setTagInput] = useState('')
  const [isFavorite, setIsFavorite] = useState(note?.is_favorite || false)
  const [isPinned, setIsPinned] = useState(note?.is_pinned || false)
  const [isArchived, setIsArchived] = useState(note?.is_archived || false)
  const [priority, setPriority] = useState<'low' | 'medium' | 'high'>(note?.priority || 'medium')
  const [saving, setSaving] = useState(false)
  const [showAI, setShowAI] = useState(false)
  const [selectedText, setSelectedText] = useState('')
  const [generatingTitle, setGeneratingTitle] = useState(false)
  const [generatingTags, setGeneratingTags] = useState(false)
  const [previewMode, setPreviewMode] = useState<'edit' | 'preview' | 'split'>('edit')

  const handleAddTag = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && tagInput.trim()) {
      e.preventDefault()
      if (!tags.includes(tagInput.trim())) {
        setTags([...tags, tagInput.trim()])
      }
      setTagInput('')
    }
  }

  const removeTag = (tagToRemove: string) => {
    setTags(tags.filter(tag => tag !== tagToRemove))
  }

  const handleSave = async () => {
    if (!title.trim() && !content.trim()) return

    setSaving(true)
    try {
      await onSave({
        title: title.trim() || 'Untitled Note',
        content,
        category_id: categoryId || null,
        tags,
        is_favorite: isFavorite,
        is_pinned: isPinned,
        is_archived: isArchived,
        priority
      })
      onClose()
    } catch (error) {
      console.error('Error saving note:', error)
    } finally {
      setSaving(false)
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      onClose()
    }
    if ((e.ctrlKey || e.metaKey) && e.key === 's') {
      e.preventDefault()
      handleSave()
    }
  }

  const handleTextSelection = () => {
    const selection = window.getSelection()
    if (selection && selection.toString().trim()) {
      setSelectedText(selection.toString().trim())
    }
  }

  const handleAIResult = (result: string) => {
    if (selectedText && content.includes(selectedText)) {
      setContent(content.replace(selectedText, result))
    } else {
      setContent(content + '\n\n' + result)
    }
    setSelectedText('')
  }

  const generateAITitle = async () => {
    if (!content.trim() || !isGeminiConfigured()) return
    
    setGeneratingTitle(true)
    try {
      const aiTitle = await generateNoteTitle(content)
      if (aiTitle && aiTitle !== 'Untitled Note') {
        setTitle(aiTitle)
      }
    } catch (error) {
      console.error('Error generating title:', error)
    } finally {
      setGeneratingTitle(false)
    }
  }

  const generateAITags = async () => {
    if (!content.trim() || !isGeminiConfigured()) return
    
    setGeneratingTags(true)
    try {
      const aiTags = await generateNoteTags(content)
      if (aiTags.length > 0) {
        const newTags = aiTags.filter(tag => !tags.includes(tag))
        setTags([...tags, ...newTags])
      }
    } catch (error) {
      console.error('Error generating tags:', error)
    } finally {
      setGeneratingTags(false)
    }
  }

  useEffect(() => {
    document.addEventListener('keydown', handleKeyDown as any)
    return () => document.removeEventListener('keydown', handleKeyDown as any)
  }, [title, content, categoryId, tags, isFavorite, isPinned, isArchived, priority])

  const wordCount = content.split(/\s+/).filter(word => word.length > 0).length
  const readingTime = Math.ceil(wordCount / 200)

  const getPriorityColor = (p: string) => {
    switch (p) {
      case 'high': return 'from-red-500 to-pink-500'
      case 'medium': return 'from-yellow-500 to-orange-500'
      case 'low': return 'from-green-500 to-emerald-500'
      default: return 'from-gray-500 to-gray-600'
    }
  }

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
      <div className="bg-white/95 dark:bg-gray-900/95 backdrop-blur-xl rounded-2xl shadow-2xl w-full max-w-7xl max-h-[90vh] overflow-hidden border border-gray-200/50 dark:border-gray-700/50">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200/50 dark:border-gray-700/50 bg-gradient-to-r from-blue-50/50 to-purple-50/50 dark:from-blue-900/20 dark:to-purple-900/20">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
              {note ? 'Edit Note' : 'Create New Note'}
            </h2>
          </div>
          
          <div className="flex items-center gap-2">
            {/* Preview Mode Toggle */}
            <div className="flex items-center bg-gray-100 dark:bg-gray-800 rounded-xl p-1 mr-2">
              <button
                onClick={() => setPreviewMode('edit')}
                className={`px-3 py-2 rounded-lg transition-all duration-200 text-sm font-medium ${
                  previewMode === 'edit'
                    ? 'bg-white dark:bg-gray-700 text-blue-600 shadow-sm'
                    : 'text-gray-500 hover:text-gray-700 dark:hover:text-gray-300'
                }`}
              >
                Edit
              </button>
              <button
                onClick={() => setPreviewMode('split')}
                className={`px-3 py-2 rounded-lg transition-all duration-200 text-sm font-medium ${
                  previewMode === 'split'
                    ? 'bg-white dark:bg-gray-700 text-blue-600 shadow-sm'
                    : 'text-gray-500 hover:text-gray-700 dark:hover:text-gray-300'
                }`}
              >
                Split
              </button>
              <button
                onClick={() => setPreviewMode('preview')}
                className={`px-3 py-2 rounded-lg transition-all duration-200 text-sm font-medium ${
                  previewMode === 'preview'
                    ? 'bg-white dark:bg-gray-700 text-blue-600 shadow-sm'
                    : 'text-gray-500 hover:text-gray-700 dark:hover:text-gray-300'
                }`}
              >
                Preview
              </button>
            </div>

            {/* AI Assistant Button */}
            {isGeminiConfigured() && (
              <button
                onClick={() => setShowAI(true)}
                className="flex items-center gap-2 px-3 py-2.5 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white rounded-xl transition-all duration-200 font-medium shadow-lg hover:shadow-xl transform hover:scale-105"
                title="Open AI Assistant"
              >
                <Brain className="w-4 h-4" />
                AI Assistant
              </button>
            )}

            {/* Quick Actions */}
            <button
              onClick={() => setIsPinned(!isPinned)}
              className={`p-2.5 rounded-xl transition-all duration-200 ${
                isPinned
                  ? 'text-blue-600 bg-blue-100 dark:bg-blue-900/30 shadow-sm'
                  : 'text-gray-400 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20'
              }`}
              title={isPinned ? 'Unpin note' : 'Pin note'}
            >
              <Pin className="w-5 h-5" />
            </button>
            
            <button
              onClick={() => setIsFavorite(!isFavorite)}
              className={`p-2.5 rounded-xl transition-all duration-200 ${
                isFavorite
                  ? 'text-yellow-500 bg-yellow-100 dark:bg-yellow-900/30 shadow-sm'
                  : 'text-gray-400 hover:text-yellow-500 hover:bg-yellow-50 dark:hover:bg-yellow-900/20'
              }`}
              title={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
            >
              <Star className={`w-5 h-5 ${isFavorite ? 'fill-current' : ''}`} />
            </button>
            
            <button
              onClick={() => setIsArchived(!isArchived)}
              className={`p-2.5 rounded-xl transition-all duration-200 ${
                isArchived
                  ? 'text-orange-600 bg-orange-100 dark:bg-orange-900/30 shadow-sm'
                  : 'text-gray-400 hover:text-orange-600 hover:bg-orange-50 dark:hover:bg-orange-900/20'
              }`}
              title={isArchived ? 'Unarchive note' : 'Archive note'}
            >
              <Archive className="w-5 h-5" />
            </button>
            
            <div className="w-px h-6 bg-gray-300 dark:bg-gray-600 mx-2" />
            
            <button
              onClick={handleSave}
              disabled={saving || (!title.trim() && !content.trim())}
              className="flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 disabled:from-gray-400 disabled:to-gray-500 text-white rounded-xl transition-all duration-200 font-medium shadow-lg hover:shadow-xl transform hover:scale-105 disabled:transform-none"
            >
              {saving ? (
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
              ) : (
                <Save className="w-4 h-4" />
              )}
              {saving ? 'Saving...' : 'Save Note'}
            </button>
            
            <button
              onClick={onClose}
              className="p-2.5 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-500 dark:text-gray-400 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="overflow-y-auto max-h-[calc(90vh-140px)]">
          <div className="p-6 space-y-6">
            {/* Title */}
            <div className="relative">
              <input
                type="text"
                placeholder="Give your note a title..."
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full text-3xl font-bold bg-transparent border-none outline-none placeholder-gray-400 dark:placeholder-gray-500 text-gray-900 dark:text-white focus:placeholder-gray-300 dark:focus:placeholder-gray-600 transition-colors pr-12"
                autoFocus
              />
              {isGeminiConfigured() && content.trim() && (
                <button
                  onClick={generateAITitle}
                  disabled={generatingTitle}
                  className="absolute right-0 top-1/2 transform -translate-y-1/2 p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-400 hover:text-purple-600 dark:hover:text-purple-400 transition-colors"
                  title="Generate AI title"
                >
                  {generatingTitle ? (
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-purple-600"></div>
                  ) : (
                    <Wand2 className="w-4 h-4" />
                  )}
                </button>
              )}
            </div>

            {/* Metadata Row */}
            <div className="flex flex-wrap gap-4 p-4 bg-gray-50/50 dark:bg-gray-800/50 rounded-xl border border-gray-200/50 dark:border-gray-700/50">
              {/* Category */}
              <div className="flex items-center gap-2 min-w-0">
                <BookOpen className="w-4 h-4 text-gray-500 flex-shrink-0" />
                <select
                  value={categoryId}
                  onChange={(e) => setCategoryId(e.target.value)}
                  className="bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-gray-900 dark:text-white transition-all duration-200"
                >
                  <option value="">No category</option>
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Priority */}
              <div className="flex items-center gap-2 min-w-0">
                <AlertCircle className="w-4 h-4 text-gray-500 flex-shrink-0" />
                <select
                  value={priority}
                  onChange={(e) => setPriority(e.target.value as 'low' | 'medium' | 'high')}
                  className="bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-gray-900 dark:text-white transition-all duration-200"
                >
                  <option value="low">Low Priority</option>
                  <option value="medium">Medium Priority</option>
                  <option value="high">High Priority</option>
                </select>
              </div>

              {/* Tags */}
              <div className="flex items-center gap-2 flex-1 min-w-0">
                <Tag className="w-4 h-4 text-gray-500 flex-shrink-0" />
                <input
                  type="text"
                  placeholder="Add tags (press Enter)"
                  value={tagInput}
                  onChange={(e) => setTagInput(e.target.value)}
                  onKeyDown={handleAddTag}
                  className="flex-1 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 transition-all duration-200"
                />
                {isGeminiConfigured() && content.trim() && (
                  <button
                    onClick={generateAITags}
                    disabled={generatingTags}
                    className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-400 hover:text-purple-600 dark:hover:text-purple-400 transition-colors"
                    title="Generate AI tags"
                  >
                    {generatingTags ? (
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-purple-600"></div>
                    ) : (
                      <Wand2 className="w-4 h-4" />
                    )}
                  </button>
                )}
              </div>
            </div>

            {/* Tags Display */}
            {tags.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {tags.map((tag) => (
                  <span
                    key={tag}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-gradient-to-r from-blue-100 to-purple-100 dark:from-blue-900/30 dark:to-purple-900/30 text-blue-700 dark:text-blue-300 rounded-lg text-sm border border-blue-200/50 dark:border-blue-800/50"
                  >
                    {tag}
                    <button
                      onClick={() => removeTag(tag)}
                      className="hover:text-blue-900 dark:hover:text-blue-100 transition-colors"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))}
              </div>
            )}

            {/* Content Editor/Preview */}
            <div className={`grid gap-6 ${previewMode === 'split' ? 'grid-cols-2' : 'grid-cols-1'}`}>
              {/* Editor */}
              {(previewMode === 'edit' || previewMode === 'split') && (
                <div className="relative">
                  <textarea
                    placeholder="Start writing your note... ✨"
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    onMouseUp={handleTextSelection}
                    onKeyUp={handleTextSelection}
                    className="w-full h-96 bg-white/50 dark:bg-gray-800/50 border border-gray-200 dark:border-gray-700 rounded-xl p-6 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 resize-none text-base leading-relaxed transition-all duration-200"
                    style={{ fontFamily: 'ui-sans-serif, system-ui, sans-serif' }}
                  />
                  
                  {/* Priority Indicator */}
                  <div className={`absolute top-4 right-4 w-3 h-3 rounded-full bg-gradient-to-r ${getPriorityColor(priority)} shadow-sm`} />
                  
                  {/* AI Hint */}
                  {isGeminiConfigured() && selectedText && (
                    <div className="absolute bottom-4 right-4">
                      <button
                        onClick={() => setShowAI(true)}
                        className="flex items-center gap-2 px-3 py-2 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white rounded-lg text-sm font-medium shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-200"
                      >
                        <Brain className="w-4 h-4" />
                        Enhance with AI
                      </button>
                    </div>
                  )}
                </div>
              )}

              {/* Preview */}
              {(previewMode === 'preview' || previewMode === 'split') && (
                <div className="relative">
                  <div className="h-96 bg-white/50 dark:bg-gray-800/50 border border-gray-200 dark:border-gray-700 rounded-xl p-6 overflow-y-auto">
                    {content.trim() ? (
                      <ReactMarkdown
                        remarkPlugins={[remarkGfm]}
                        rehypePlugins={[rehypeHighlight]}
                        className="prose prose-sm prose-gray dark:prose-invert max-w-none"
                        components={{
                          h1: ({ children }) => (
                            <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-4 mt-6 first:mt-0 border-b border-gray-200 dark:border-gray-700 pb-2">
                              {children}
                            </h1>
                          ),
                          h2: ({ children }) => (
                            <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-3 mt-5 first:mt-0">
                              {children}
                            </h2>
                          ),
                          h3: ({ children }) => (
                            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2 mt-4 first:mt-0">
                              {children}
                            </h3>
                          ),
                          p: ({ children }) => (
                            <p className="text-gray-700 dark:text-gray-300 mb-3 leading-relaxed">
                              {children}
                            </p>
                          ),
                          blockquote: ({ children }) => (
                            <blockquote className="border-l-4 border-blue-500 pl-3 py-1 my-3 bg-blue-50 dark:bg-blue-900/20 rounded-r-lg">
                              <div className="text-gray-700 dark:text-gray-300 italic">
                                {children}
                              </div>
                            </blockquote>
                          ),
                          code: ({ inline, children, ...props }) => (
                            inline ? (
                              <code className="bg-gray-100 dark:bg-gray-800 px-1 py-0.5 rounded text-sm font-mono text-gray-900 dark:text-gray-100" {...props}>
                                {children}
                              </code>
                            ) : (
                              <code className="block bg-gray-100 dark:bg-gray-800 p-3 rounded-lg text-sm font-mono text-gray-900 dark:text-gray-100 overflow-x-auto" {...props}>
                                {children}
                              </code>
                            )
                          ),
                          pre: ({ children }) => (
                            <pre className="bg-gray-100 dark:bg-gray-800 p-3 rounded-lg overflow-x-auto my-3 border border-gray-200 dark:border-gray-700">
                              {children}
                            </pre>
                          ),
                          ul: ({ children }) => (
                            <ul className="list-disc list-inside mb-3 space-y-1 text-gray-700 dark:text-gray-300">
                              {children}
                            </ul>
                          ),
                          ol: ({ children }) => (
                            <ol className="list-decimal list-inside mb-3 space-y-1 text-gray-700 dark:text-gray-300">
                              {children}
                            </ol>
                          ),
                          li: ({ children }) => (
                            <li className="text-gray-700 dark:text-gray-300">
                              {children}
                            </li>
                          )
                        }}
                      >
                        {content}
                      </ReactMarkdown>
                    ) : (
                      <div className="flex items-center justify-center h-full text-gray-400 dark:text-gray-500">
                        <div className="text-center">
                          <Code className="w-12 h-12 mx-auto mb-2" />
                          <p className="text-sm">Markdown preview will appear here</p>
                        </div>
                      </div>
                    )}
                  </div>
                  
                  {/* Preview Label */}
                  <div className="absolute top-2 right-2 px-2 py-1 bg-gray-200 dark:bg-gray-700 rounded text-xs text-gray-600 dark:text-gray-400">
                    Preview
                  </div>
                </div>
              )}
            </div>

            {/* Stats */}
            <div className="flex items-center justify-between p-4 bg-gradient-to-r from-gray-50 to-gray-100 dark:from-gray-800 dark:to-gray-700 rounded-xl border border-gray-200/50 dark:border-gray-700/50">
              <div className="flex items-center gap-6 text-sm text-gray-600 dark:text-gray-400">
                <div className="flex items-center gap-1.5">
                  <div className="w-2 h-2 bg-blue-500 rounded-full" />
                  <span>{wordCount} words</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <div className="w-2 h-2 bg-purple-500 rounded-full" />
                  <span>{readingTime} min read</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <div className="w-2 h-2 bg-green-500 rounded-full" />
                  <span>{content.length} characters</span>
                </div>
              </div>
              
              <div className="text-xs text-gray-500 dark:text-gray-400">
                Press <kbd className="px-1.5 py-0.5 bg-gray-200 dark:bg-gray-600 rounded text-xs">Ctrl+S</kbd> to save
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* AI Assistant Modal */}
      {showAI && (
        <AIAssistant
          isOpen={showAI}
          onClose={() => setShowAI(false)}
          selectedText={selectedText}
          onApplyResult={handleAIResult}
        />
      )}
    </div>
  )
}