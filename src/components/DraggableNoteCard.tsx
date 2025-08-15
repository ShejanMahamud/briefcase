import React from 'react'
import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { NoteCard } from './NoteCard'
import { Note, Category } from '../lib/supabase'

interface DraggableNoteCardProps {
  note: Note
  categories: Category[]
  onEdit: (note: Note) => void
  onView: (note: Note) => void
  onDelete: (id: string) => void
  onToggleFavorite: (id: string) => void
  onTogglePin: (id: string) => void
  onToggleArchive: (id: string) => void
}

export const DraggableNoteCard: React.FC<DraggableNoteCardProps> = ({
  note,
  categories,
  onEdit,
  onView,
  onDelete,
  onToggleFavorite,
  onTogglePin,
  onToggleArchive
}) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: note.id })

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
      <NoteCard
        note={note}
        categories={categories}
        onEdit={onEdit}
        onView={onView}
        onDelete={onDelete}
        onToggleFavorite={onToggleFavorite}
        onTogglePin={onTogglePin}
        onToggleArchive={onToggleArchive}
      />
    </div>
  )
}