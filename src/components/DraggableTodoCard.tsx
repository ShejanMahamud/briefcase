import React from 'react'
import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { TodoCard } from './TodoCard'
import { Todo, Category } from '../lib/supabase'

interface DraggableTodoCardProps {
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

export const DraggableTodoCard: React.FC<DraggableTodoCardProps> = ({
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
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: todo.id })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      className={`cursor-grab active:cursor-grabbing ${isDragging ? 'z-50' : ''}`}
    >
      <TodoCard
        todo={todo}
        categories={categories}
        onEdit={onEdit}
        onView={onView}
        onDelete={onDelete}
        onToggleComplete={onToggleComplete}
        onTogglePin={onTogglePin}
        onToggleFavorite={onToggleFavorite}
        onToggleArchive={onToggleArchive}
      />
    </div>
  )
}