import React, { useState, useMemo, useEffect } from 'react'
import { Layout } from './components/Layout'
import { DraggableNoteCard } from './components/DraggableNoteCard'
import { DraggableNoteListItem } from './components/DraggableNoteListItem'
import { DraggableTodoCard } from './components/DraggableTodoCard'
import { NoteEditor } from './components/NoteEditor'
import { NoteViewer } from './components/NoteViewer'
import { EmptyState } from './components/EmptyState'
import { AuthModal } from './components/AuthModal'
import { CategoryManager } from './components/CategoryManager'
import { TodoEditor } from './components/TodoEditor'
import { TodoViewer } from './components/TodoViewer'
import { ConfirmationModal } from './components/ConfirmationModal'
import { NotificationToast } from './components/NotificationToast'
import { DragDropProvider } from './components/DragDropProvider'
import { DropZones } from './components/DropZones'
import { useAuth } from './hooks/useAuth'
import { useNotes } from './hooks/useNotes'
import { useCategories } from './hooks/useCategories'
import { useTodos } from './hooks/useTodos'
import { useConfirmation } from './hooks/useConfirmation'
import { useNotification } from './hooks/useNotification'
import { Note, Todo } from './lib/supabase'

function App() {
  const { user, loading: authLoading } = useAuth()
  const { 
    notes, 
    loading: notesLoading, 
    error, 
    createNote, 
    updateNote, 
    deleteNote, 
    toggleFavorite,
    togglePin,
    toggleArchive
  } = useNotes()
  
  const { 
    categories, 
    loading: categoriesLoading,
    createCategory, 
    updateCategory, 
    deleteCategory
  } = useCategories()

  const {
    todos,
    loading: todosLoading,
    createTodo,
    updateTodo,
    deleteTodo,
    toggleComplete,
    togglePin: toggleTodoPin,
    toggleFavorite: toggleTodoFavorite,
    toggleArchive: toggleTodoArchive
  } = useTodos()
  
  const { confirmation, showConfirmation, hideConfirmation, handleConfirm } = useConfirmation()
  const { notification, hideNotification, showSuccess, showError, showInfo } = useNotification()
  
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('all')
  const [showFavorites, setShowFavorites] = useState(false)
  const [showArchived, setShowArchived] = useState(false)
  const [showCompleted, setShowCompleted] = useState(false)
  const [showPending, setShowPending] = useState(false)
  const [editingNote, setEditingNote] = useState<Note | null>(null)
  const [viewingNote, setViewingNote] = useState<Note | null>(null)
  const [editingTodo, setEditingTodo] = useState<Todo | null>(null)
  const [viewingTodo, setViewingTodo] = useState<Todo | null>(null)
  const [showEditor, setShowEditor] = useState(false)
  const [showTodoEditor, setShowTodoEditor] = useState(false)
  const [showAuthModal, setShowAuthModal] = useState(false)
  const [showCategoryManager, setShowCategoryManager] = useState(false)
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid')
  const [activeTab, setActiveTab] = useState<'notes' | 'todos'>('notes')
  const [isDragging, setIsDragging] = useState(false)

  // Show auth modal if user is not authenticated
  useEffect(() => {
    if (!authLoading && !user) {
      setShowAuthModal(true)
    } else if (user) {
      setShowAuthModal(false)
    }
  }, [user, authLoading])

  // Filter notes based on search, category, favorites, and archived status
  const filteredNotes = useMemo(() => {
    let filtered = notes

    // Archive filter
    filtered = filtered.filter(note => note.is_archived === showArchived)

    // Search filter
    if (searchTerm) {
      filtered = filtered.filter(note =>
        note.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        note.content.toLowerCase().includes(searchTerm.toLowerCase()) ||
        note.tags.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()))
      )
    }

    // Category filter
    if (selectedCategory !== 'all') {
      filtered = filtered.filter(note => note.category_id === selectedCategory)
    }

    // Favorites filter
    if (showFavorites) {
      filtered = filtered.filter(note => note.is_favorite)
    }

    // Sort by pinned first, then by updated date
    return filtered.sort((a, b) => {
      if (a.is_pinned && !b.is_pinned) return -1
      if (!a.is_pinned && b.is_pinned) return 1
      return new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime()
    })
  }, [notes, searchTerm, selectedCategory, showFavorites, showArchived])

  // Filter todos based on search, category, and completion status
  const filteredTodos = useMemo(() => {
    let filtered = todos

    // Archive filter
    filtered = filtered.filter(todo => todo.is_archived === showArchived)

    // Completion filter
    if (showCompleted) {
      filtered = filtered.filter(todo => todo.is_completed)
    } else if (showPending) {
      filtered = filtered.filter(todo => !todo.is_completed)
    }

    // Search filter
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

    // Favorites filter
    if (showFavorites) {
      filtered = filtered.filter(todo => todo.is_favorite)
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
  }, [todos, searchTerm, selectedCategory, showCompleted, showPending, showFavorites, showArchived])

  const handleNewNote = () => {
    setEditingNote(null)
    setViewingNote(null)
    setShowEditor(true)
  }

  const handleNewTodo = () => {
    setEditingTodo(null)
    setViewingTodo(null)
    setShowTodoEditor(true)
  }

  const handleEditNote = (note: Note) => {
    setEditingNote(note)
    setViewingNote(null)
    setShowEditor(true)
  }

  const handleViewNote = (note: Note) => {
    setViewingNote(note)
    setShowEditor(false)
  }

  const handleEditTodo = (todo: Todo) => {
    setEditingTodo(todo)
    setViewingTodo(null)
    setShowTodoEditor(true)
  }

  const handleViewTodo = (todo: Todo) => {
    setViewingTodo(todo)
    setShowTodoEditor(false)
  }

  const handleSaveNote = async (noteData: any) => {
    try {
      if (editingNote) {
        await updateNote(editingNote.id, noteData)
        showSuccess('Note updated', 'Your note has been saved successfully')
      } else {
        await createNote(noteData)
        showSuccess('Note created', 'Your new note has been created successfully')
      }
      setShowEditor(false)
      setEditingNote(null)
    } catch (error) {
      showError('Save failed', 'Failed to save note. Please try again.')
    }
  }

  const handleSaveTodo = async (todoData: any) => {
    try {
      if (editingTodo) {
        await updateTodo(editingTodo.id, todoData)
        showSuccess('Todo updated', 'Your todo has been saved successfully')
      } else {
        await createTodo(todoData)
        showSuccess('Todo created', 'Your new todo has been created successfully')
      }
      setShowTodoEditor(false)
      setEditingTodo(null)
    } catch (error) {
      showError('Save failed', 'Failed to save todo. Please try again.')
    }
  }

  const handleDeleteNote = async (id: string) => {
    const note = notes.find(n => n.id === id)
    if (!note) return

    showConfirmation({
      title: 'Delete Note',
      message: `Are you sure you want to delete "${note.title || 'Untitled Note'}"? This action cannot be undone.`,
      confirmText: 'Delete Note',
      cancelText: 'Keep Note',
      type: 'danger',
      icon: 'delete',
      onConfirm: async () => {
        try {
          await deleteNote(id)
          showSuccess('Note deleted', 'The note has been permanently deleted', 'delete')
          
          // Close viewer if the deleted note was being viewed
          if (viewingNote?.id === id) {
            setViewingNote(null)
          }
        } catch (error) {
          showError('Delete failed', 'Failed to delete note. Please try again.')
        }
      }
    })
  }

  const handleDeleteTodo = async (id: string) => {
    const todo = todos.find(t => t.id === id)
    if (!todo) return

    showConfirmation({
      title: 'Delete Todo',
      message: `Are you sure you want to delete "${todo.title}"? This action cannot be undone.`,
      confirmText: 'Delete Todo',
      cancelText: 'Keep Todo',
      type: 'danger',
      icon: 'delete',
      onConfirm: async () => {
        try {
          await deleteTodo(id)
          showSuccess('Todo deleted', 'The todo has been permanently deleted', 'delete')
          
          // Close viewer if the deleted todo was being viewed
          if (viewingTodo?.id === id) {
            setViewingTodo(null)
          }
        } catch (error) {
          showError('Delete failed', 'Failed to delete todo. Please try again.')
        }
      }
    })
  }

  const handleToggleFavorites = () => {
    setShowFavorites(!showFavorites)
    setSelectedCategory('all')
    setShowCompleted(false)
    setShowPending(false)
    setShowArchived(false)
  }

  const handleToggleArchived = () => {
    setShowArchived(!showArchived)
    setSelectedCategory('all')
    setShowFavorites(false)
    setShowCompleted(false)
    setShowPending(false)
  }

  const handleToggleCompleted = () => {
    setShowCompleted(!showCompleted)
    setShowPending(false)
    setSelectedCategory('all')
    setShowFavorites(false)
    setShowArchived(false)
  }

  const handleTogglePending = () => {
    setShowPending(!showPending)
    setShowCompleted(false)
    setSelectedCategory('all')
    setShowFavorites(false)
    setShowArchived(false)
  }

  const handleToggleFavoriteWithNotification = async (id: string) => {
    const note = notes.find(n => n.id === id)
    if (!note) return

    try {
      await toggleFavorite(id)
      if (note.is_favorite) {
        showInfo('Removed from favorites', undefined, 'star')
      } else {
        showSuccess('Added to favorites', undefined, 'star')
      }
    } catch (error) {
      showError('Action failed', 'Failed to update favorite status')
    }
  }

  const handleTogglePinWithNotification = async (id: string) => {
    const note = notes.find(n => n.id === id)
    if (!note) return

    try {
      await togglePin(id)
      if (note.is_pinned) {
        showInfo('Note unpinned', undefined, 'pin')
      } else {
        showSuccess('Note pinned', undefined, 'pin')
      }
    } catch (error) {
      showError('Action failed', 'Failed to update pin status')
    }
  }

  const handleToggleArchiveWithNotification = async (id: string) => {
    const note = notes.find(n => n.id === id)
    if (!note) return

    try {
      await toggleArchive(id)
      if (note.is_archived) {
        showSuccess('Note restored', 'Note moved back to active notes', 'archive')
      } else {
        showInfo('Note archived', 'Note moved to archive', 'archive')
      }
    } catch (error) {
      showError('Action failed', 'Failed to update archive status')
    }
  }

  const handleToggleCompleteWithNotification = async (id: string) => {
    const todo = todos.find(t => t.id === id)
    if (!todo) return

    try {
      await toggleComplete(id)
      if (todo.is_completed) {
        showInfo('Todo marked as pending', undefined, 'check')
      } else {
        showSuccess('Todo completed', 'Great job!', 'check')
      }
    } catch (error) {
      showError('Action failed', 'Failed to update todo status')
    }
  }

  const handleToggleTodoPinWithNotification = async (id: string) => {
    const todo = todos.find(t => t.id === id)
    if (!todo) return

    try {
      await toggleTodoPin(id)
      if (todo.is_pinned) {
        showInfo('Todo unpinned', undefined, 'pin')
      } else {
        showSuccess('Todo pinned', undefined, 'pin')
      }
    } catch (error) {
      showError('Action failed', 'Failed to update pin status')
    }
  }

  const handleToggleTodoFavoriteWithNotification = async (id: string) => {
    const todo = todos.find(t => t.id === id)
    if (!todo) return

    try {
      await toggleTodoFavorite(id)
      if (todo.is_favorite) {
        showInfo('Removed from favorites', undefined, 'star')
      } else {
        showSuccess('Added to favorites', undefined, 'star')
      }
    } catch (error) {
      showError('Action failed', 'Failed to update favorite status')
    }
  }

  const handleToggleTodoArchiveWithNotification = async (id: string) => {
    const todo = todos.find(t => t.id === id)
    if (!todo) return

    try {
      await toggleTodoArchive(id)
      if (todo.is_archived) {
        showSuccess('Todo restored', 'Todo moved back to active todos', 'archive')
      } else {
        showInfo('Todo archived', 'Todo moved to archive', 'archive')
      }
    } catch (error) {
      showError('Action failed', 'Failed to update archive status')
    }
  }

  const getEmptyStateType = () => {
    if (activeTab === 'todos') {
      if (showCompleted) return 'no-notes'
      if (showPending) return 'no-notes'
      if (searchTerm) return 'no-search-results'
      return 'no-notes'
    }
    if (showArchived) return 'no-notes'
    if (showFavorites) return 'no-favorites'
    if (searchTerm) return 'no-search-results'
    return 'no-notes'
  }

  // Show loading screen while checking authentication
  if (authLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    )
  }

  // Show auth modal if not authenticated
  if (!user) {
    return (
      <AuthModal
        isOpen={showAuthModal}
        onClose={() => setShowAuthModal(false)}
        onSuccess={() => setShowAuthModal(false)}
      />
    )
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-red-600 mb-2">Error</h2>
          <p className="text-gray-600">{error}</p>
          <p className="text-sm text-gray-500 mt-4">
            Make sure to connect to Supabase and set up the database schema.
          </p>
        </div>
      </div>
    )
  }

  const isLoading = notesLoading || categoriesLoading || todosLoading

  const handleShowNotification = (type: 'success' | 'error' | 'info', title: string, message?: string) => {
    if (type === 'success') {
      showSuccess(title, message)
    } else if (type === 'error') {
      showError(title, message)
    } else {
      showInfo(title, message)
    }
  }

  return (
    <>
      <DragDropProvider
        notes={filteredNotes}
        todos={filteredTodos}
        categories={categories}
        onUpdateNote={updateNote}
        onUpdateTodo={updateTodo}
        activeTab={activeTab}
        viewMode={viewMode}
        onShowNotification={handleShowNotification}
      >
        <Layout
          searchTerm={searchTerm}
          onSearchChange={setSearchTerm}
          selectedCategory={selectedCategory}
          onCategoryChange={setSelectedCategory}
          showFavorites={showFavorites}
          onToggleFavorites={handleToggleFavorites}
          showArchived={showArchived}
          onToggleArchived={handleToggleArchived}
          onNewNote={handleNewNote}
          onNewTodo={handleNewTodo}
          onManageCategories={() => setShowCategoryManager(true)}
          categories={categories}
          user={user}
          viewMode={viewMode}
          onViewModeChange={setViewMode}
          activeTab={activeTab}
          onTabChange={setActiveTab}
          todos={todos}
          showCompleted={showCompleted}
          onToggleCompleted={handleToggleCompleted}
          showPending={showPending}
          onTogglePending={handleTogglePending}
        >
          {isLoading ? (
            <div className="flex items-center justify-center py-20">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            </div>
          ) : activeTab === 'notes' ? (
            filteredNotes.length === 0 ? (
              <EmptyState type={getEmptyStateType()} onCreateNote={handleNewNote} />
            ) : (
              <div className={viewMode === 'grid' 
                ? "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
                : "space-y-4"
              }>
                {filteredNotes.map((note) => (
                  viewMode === 'grid' ? (
                    <DraggableNoteCard
                      key={note.id}
                      note={note}
                      categories={categories}
                      onEdit={handleEditNote}
                      onView={handleViewNote}
                      onDelete={handleDeleteNote}
                      onToggleFavorite={handleToggleFavoriteWithNotification}
                      onTogglePin={handleTogglePinWithNotification}
                      onToggleArchive={handleToggleArchiveWithNotification}
                    />
                  ) : (
                    <DraggableNoteListItem
                      key={note.id}
                      note={note}
                      categories={categories}
                      onEdit={handleEditNote}
                      onView={handleViewNote}
                      onDelete={handleDeleteNote}
                      onToggleFavorite={handleToggleFavoriteWithNotification}
                      onTogglePin={handleTogglePinWithNotification}
                      onToggleArchive={handleToggleArchiveWithNotification}
                    />
                  )
                ))}
              </div>
            )
          ) : (
            filteredTodos.length === 0 ? (
              <EmptyState type={getEmptyStateType()} onCreateNote={handleNewTodo} />
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                {filteredTodos.map((todo) => (
                  <DraggableTodoCard
                    key={todo.id}
                    todo={todo}
                    categories={categories}
                    onEdit={handleEditTodo}
                    onView={handleViewTodo}
                    onDelete={handleDeleteTodo}
                    onToggleComplete={handleToggleCompleteWithNotification}
                    onTogglePin={handleToggleTodoPinWithNotification}
                    onToggleFavorite={handleToggleTodoFavoriteWithNotification}
                    onToggleArchive={handleToggleTodoArchiveWithNotification}
                  />
                ))}
              </div>
            )
          )}

          {showEditor && (
            <NoteEditor
              note={editingNote}
              onSave={handleSaveNote}
              onClose={() => {
                setShowEditor(false)
                setEditingNote(null)
              }}
              categories={categories}
            />
          )}

          {showTodoEditor && (
            <TodoEditor
              todo={editingTodo}
              onSave={handleSaveTodo}
              onClose={() => {
                setShowTodoEditor(false)
                setEditingTodo(null)
              }}
              categories={categories}
            />
          )}

          {viewingNote && (
            <NoteViewer
              note={viewingNote}
              categories={categories}
              onClose={() => setViewingNote(null)}
              onEdit={() => handleEditNote(viewingNote)}
              onToggleFavorite={handleToggleFavoriteWithNotification}
              onTogglePin={handleTogglePinWithNotification}
              onToggleArchive={handleToggleArchiveWithNotification}
            />
          )}

          {viewingTodo && (
            <TodoViewer
              todo={viewingTodo}
              categories={categories}
              onClose={() => setViewingTodo(null)}
              onEdit={() => handleEditTodo(viewingTodo)}
              onToggleFavorite={handleToggleTodoFavoriteWithNotification}
              onTogglePin={handleToggleTodoPinWithNotification}
              onToggleArchive={handleToggleTodoArchiveWithNotification}
              onToggleComplete={handleToggleCompleteWithNotification}
            />
          )}

          {showCategoryManager && (
            <CategoryManager
              isOpen={showCategoryManager}
              onClose={() => setShowCategoryManager(false)}
              categories={categories}
              onCreateCategory={createCategory}
              onUpdateCategory={updateCategory}
              onDeleteCategory={deleteCategory}
            />
          )}
        </Layout>

        {/* Drop Zones Overlay */}
        <DropZones 
          categories={categories} 
          activeTab={activeTab} 
          isVisible={isDragging} 
        />
      </DragDropProvider>

      {/* Confirmation Modal */}
      <ConfirmationModal
        isOpen={confirmation.isOpen}
        onClose={hideConfirmation}
        onConfirm={handleConfirm}
        title={confirmation.title}
        message={confirmation.message}
        confirmText={confirmation.confirmText}
        cancelText={confirmation.cancelText}
        type={confirmation.type}
        icon={confirmation.icon}
      />

      {/* Notification Toast */}
      <NotificationToast
        isOpen={notification.isOpen}
        onClose={hideNotification}
        title={notification.title}
        message={notification.message}
        type={notification.type}
        icon={notification.icon}
        autoClose={notification.autoClose}
        duration={notification.duration}
      />
    </>
  )
}

export default App