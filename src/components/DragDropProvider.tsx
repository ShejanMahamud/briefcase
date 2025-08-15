import React from 'react'
import {
  DndContext,
  DragEndEvent,
  DragOverEvent,
  DragStartEvent,
  DragOverlay,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  UniqueIdentifier,
} from '@dnd-kit/core'
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
  rectSortingStrategy,
} from '@dnd-kit/sortable'
import { Note, Todo, Category } from '../lib/supabase'

interface DragDropProviderProps {
  children: React.ReactNode
  notes: Note[]
  todos: Todo[]
  categories: Category[]
  onUpdateNote: (id: string, updates: Partial<Note>) => Promise<void>
  onUpdateTodo: (id: string, updates: Partial<Todo>) => Promise<void>
  activeTab: 'notes' | 'todos'
  viewMode: 'grid' | 'list'
  onShowNotification: (type: 'success' | 'error' | 'info', title: string, message?: string) => void
}

export const DragDropProvider: React.FC<DragDropProviderProps> = ({
  children,
  notes,
  todos,
  categories,
  onUpdateNote,
  onUpdateTodo,
  activeTab,
  viewMode,
  onShowNotification
}) => {
  const [activeId, setActiveId] = React.useState<UniqueIdentifier | null>(null)
  const [draggedItem, setDraggedItem] = React.useState<Note | Todo | null>(null)

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  )

  const handleDragStart = (event: DragStartEvent) => {
    const { active } = event
    setActiveId(active.id)

    // Find the dragged item
    if (activeTab === 'notes') {
      const note = notes.find(n => n.id === active.id)
      setDraggedItem(note || null)
    } else {
      const todo = todos.find(t => t.id === active.id)
      setDraggedItem(todo || null)
    }
  }

  const handleDragOver = (event: DragOverEvent) => {
    const { active, over } = event
    if (!over) return

    const activeId = active.id
    const overId = over.id

    // Handle category drop zones
    if (typeof overId === 'string' && overId.startsWith('category-')) {
      const categoryId = overId.replace('category-', '')
      const category = categories.find(c => c.id === categoryId)
      
      if (category && draggedItem) {
        // Visual feedback could be added here
      }
    }

    // Handle priority drop zones
    if (typeof overId === 'string' && overId.startsWith('priority-')) {
      const priority = overId.replace('priority-', '') as 'low' | 'medium' | 'high'
      
      if (draggedItem) {
        // Visual feedback could be added here
      }
    }
  }

  const handleDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event
    setActiveId(null)
    setDraggedItem(null)

    if (!over) return

    const activeId = active.id
    const overId = over.id

    try {
      // Handle category assignment
      if (typeof overId === 'string' && overId.startsWith('category-')) {
        const categoryId = overId.replace('category-', '')
        const category = categories.find(c => c.id === categoryId)
        
        if (category) {
          if (activeTab === 'notes') {
            await onUpdateNote(activeId as string, { category_id: categoryId })
            onShowNotification('success', 'Category updated', `Note moved to ${category.name}`)
          } else {
            await onUpdateTodo(activeId as string, { category_id: categoryId })
            onShowNotification('success', 'Category updated', `Todo moved to ${category.name}`)
          }
        }
        return
      }

      // Handle priority assignment
      if (typeof overId === 'string' && overId.startsWith('priority-')) {
        const priority = overId.replace('priority-', '') as 'low' | 'medium' | 'high'
        
        if (activeTab === 'notes') {
          await onUpdateNote(activeId as string, { priority })
          onShowNotification('success', 'Priority updated', `Note priority set to ${priority}`)
        } else {
          await onUpdateTodo(activeId as string, { priority })
          onShowNotification('success', 'Priority updated', `Todo priority set to ${priority}`)
        }
        return
      }

      // Handle completion status for todos
      if (typeof overId === 'string' && overId.startsWith('status-')) {
        const isCompleted = overId === 'status-completed'
        
        if (activeTab === 'todos') {
          await onUpdateTodo(activeId as string, { is_completed: isCompleted })
          onShowNotification('success', 'Status updated', `Todo marked as ${isCompleted ? 'completed' : 'pending'}`)
        }
        return
      }

      // Handle archive/favorite actions
      if (typeof overId === 'string' && overId.startsWith('action-')) {
        const action = overId.replace('action-', '')
        
        if (action === 'archive') {
          if (activeTab === 'notes') {
            await onUpdateNote(activeId as string, { is_archived: true })
            onShowNotification('info', 'Note archived', 'Note moved to archive')
          } else {
            await onUpdateTodo(activeId as string, { is_archived: true })
            onShowNotification('info', 'Todo archived', 'Todo moved to archive')
          }
        } else if (action === 'favorite') {
          if (activeTab === 'notes') {
            await onUpdateNote(activeId as string, { is_favorite: true })
            onShowNotification('success', 'Added to favorites', 'Note marked as favorite')
          } else {
            await onUpdateTodo(activeId as string, { is_favorite: true })
            onShowNotification('success', 'Added to favorites', 'Todo marked as favorite')
          }
        } else if (action === 'pin') {
          if (activeTab === 'notes') {
            await onUpdateNote(activeId as string, { is_pinned: true })
            onShowNotification('success', 'Note pinned', 'Note pinned to top')
          } else {
            await onUpdateTodo(activeId as string, { is_pinned: true })
            onShowNotification('success', 'Todo pinned', 'Todo pinned to top')
          }
        }
        return
      }

      // Handle reordering (this would require a custom order field in the database)
      if (activeId !== overId) {
        // For now, we'll just show a notification that reordering happened
        onShowNotification('info', 'Items reordered', 'Custom ordering will be saved in a future update')
      }

    } catch (error) {
      console.error('Drag and drop error:', error)
      onShowNotification('error', 'Update failed', 'Failed to update item. Please try again.')
    }
  }

  const strategy = viewMode === 'grid' ? rectSortingStrategy : verticalListSortingStrategy

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragStart={handleDragStart}
      onDragOver={handleDragOver}
      onDragEnd={handleDragEnd}
    >
      <SortableContext
        items={activeTab === 'notes' ? notes.map(n => n.id) : todos.map(t => t.id)}
        strategy={strategy}
      >
        {children}
      </SortableContext>
      
      <DragOverlay>
        {activeId && draggedItem ? (
          <div className="transform rotate-3 opacity-90 scale-105">
            <DragPreview item={draggedItem} activeTab={activeTab} categories={categories} />
          </div>
        ) : null}
      </DragOverlay>
    </DndContext>
  )
}

interface DragPreviewProps {
  item: Note | Todo
  activeTab: 'notes' | 'todos'
  categories: Category[]
}

const DragPreview: React.FC<DragPreviewProps> = ({ item, activeTab, categories }) => {
  const category = categories.find(c => c.id === item.category_id)

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-2xl border-2 border-blue-500 p-4 max-w-sm">
      <div className="flex items-center gap-3 mb-2">
        <div className="w-3 h-3 bg-blue-500 rounded-full animate-pulse" />
        <h3 className="font-semibold text-gray-900 dark:text-white truncate">
          {activeTab === 'notes' ? (item as Note).title : (item as Todo).title}
        </h3>
      </div>
      
      {category && (
        <div className="flex items-center gap-2 mb-2">
          <div 
            className="w-2 h-2 rounded-full" 
            style={{ backgroundColor: category.color }}
          />
          <span className="text-xs text-gray-600 dark:text-gray-400">
            {category.name}
          </span>
        </div>
      )}
      
      <div className="flex items-center gap-2">
        <span className={`text-xs px-2 py-1 rounded-full ${
          item.priority === 'high' 
            ? 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300'
            : item.priority === 'medium'
            ? 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-300'
            : 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300'
        }`}>
          {item.priority}
        </span>
        
        {item.is_pinned && (
          <span className="text-xs bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300 px-2 py-1 rounded-full">
            Pinned
          </span>
        )}
        
        {item.is_favorite && (
          <span className="text-xs bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-300 px-2 py-1 rounded-full">
            Favorite
          </span>
        )}
      </div>
    </div>
  )
}