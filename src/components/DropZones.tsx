import React from 'react'
import { useDroppable } from '@dnd-kit/core'
import { 
  Folder, 
  Star, 
  Archive, 
  Pin, 
  AlertCircle, 
  Clock, 
  Zap, 
  CheckCircle2,
  CheckSquare
} from 'lucide-react'
import { Category } from '../lib/supabase'

interface DropZonesProps {
  categories: Category[]
  activeTab: 'notes' | 'todos'
  isVisible: boolean
}

export const DropZones: React.FC<DropZonesProps> = ({ categories, activeTab, isVisible }) => {
  if (!isVisible) return null

  return (
    <div className="fixed inset-0 bg-black/20 backdrop-blur-sm z-40 pointer-events-none">
      <div className="absolute inset-4 pointer-events-auto">
        {/* Categories Drop Zone */}
        <div className="absolute top-4 left-4 space-y-2">
          <h3 className="text-sm font-medium text-white mb-2 bg-black/50 px-2 py-1 rounded">
            Drop to assign category
          </h3>
          {categories.map((category) => (
            <CategoryDropZone key={category.id} category={category} />
          ))}
        </div>

        {/* Priority Drop Zones */}
        <div className="absolute top-4 right-4 space-y-2">
          <h3 className="text-sm font-medium text-white mb-2 bg-black/50 px-2 py-1 rounded">
            Drop to set priority
          </h3>
          <PriorityDropZone priority="high" />
          <PriorityDropZone priority="medium" />
          <PriorityDropZone priority="low" />
        </div>

        {/* Status Drop Zones (Todos only) */}
        {activeTab === 'todos' && (
          <div className="absolute bottom-4 left-4 space-y-2">
            <h3 className="text-sm font-medium text-white mb-2 bg-black/50 px-2 py-1 rounded">
              Drop to change status
            </h3>
            <StatusDropZone status="pending" />
            <StatusDropZone status="completed" />
          </div>
        )}

        {/* Action Drop Zones */}
        <div className="absolute bottom-4 right-4 space-y-2">
          <h3 className="text-sm font-medium text-white mb-2 bg-black/50 px-2 py-1 rounded">
            Drop to perform action
          </h3>
          <ActionDropZone action="pin" />
          <ActionDropZone action="favorite" />
          <ActionDropZone action="archive" />
        </div>
      </div>
    </div>
  )
}

interface CategoryDropZoneProps {
  category: Category
}

const CategoryDropZone: React.FC<CategoryDropZoneProps> = ({ category }) => {
  const { isOver, setNodeRef } = useDroppable({
    id: `category-${category.id}`,
  })

  return (
    <div
      ref={setNodeRef}
      className={`flex items-center gap-2 px-3 py-2 rounded-lg border-2 border-dashed transition-all duration-200 ${
        isOver
          ? 'border-white bg-white/20 scale-105'
          : 'border-white/50 bg-black/30'
      }`}
    >
      <div 
        className="w-3 h-3 rounded-full" 
        style={{ backgroundColor: category.color }}
      />
      <span className="text-white text-sm font-medium">{category.name}</span>
    </div>
  )
}

interface PriorityDropZoneProps {
  priority: 'high' | 'medium' | 'low'
}

const PriorityDropZone: React.FC<PriorityDropZoneProps> = ({ priority }) => {
  const { isOver, setNodeRef } = useDroppable({
    id: `priority-${priority}`,
  })

  const config = {
    high: { icon: Zap, color: 'text-red-400', bg: 'bg-red-500/20' },
    medium: { icon: AlertCircle, color: 'text-yellow-400', bg: 'bg-yellow-500/20' },
    low: { icon: Clock, color: 'text-green-400', bg: 'bg-green-500/20' }
  }

  const { icon: Icon, color, bg } = config[priority]

  return (
    <div
      ref={setNodeRef}
      className={`flex items-center gap-2 px-3 py-2 rounded-lg border-2 border-dashed transition-all duration-200 ${
        isOver
          ? 'border-white bg-white/20 scale-105'
          : 'border-white/50 bg-black/30'
      }`}
    >
      <Icon className={`w-4 h-4 ${color}`} />
      <span className="text-white text-sm font-medium capitalize">{priority}</span>
    </div>
  )
}

interface StatusDropZoneProps {
  status: 'pending' | 'completed'
}

const StatusDropZone: React.FC<StatusDropZoneProps> = ({ status }) => {
  const { isOver, setNodeRef } = useDroppable({
    id: `status-${status}`,
  })

  const config = {
    pending: { icon: CheckSquare, color: 'text-orange-400' },
    completed: { icon: CheckCircle2, color: 'text-green-400' }
  }

  const { icon: Icon, color } = config[status]

  return (
    <div
      ref={setNodeRef}
      className={`flex items-center gap-2 px-3 py-2 rounded-lg border-2 border-dashed transition-all duration-200 ${
        isOver
          ? 'border-white bg-white/20 scale-105'
          : 'border-white/50 bg-black/30'
      }`}
    >
      <Icon className={`w-4 h-4 ${color}`} />
      <span className="text-white text-sm font-medium capitalize">{status}</span>
    </div>
  )
}

interface ActionDropZoneProps {
  action: 'pin' | 'favorite' | 'archive'
}

const ActionDropZone: React.FC<ActionDropZoneProps> = ({ action }) => {
  const { isOver, setNodeRef } = useDroppable({
    id: `action-${action}`,
  })

  const config = {
    pin: { icon: Pin, color: 'text-blue-400' },
    favorite: { icon: Star, color: 'text-yellow-400' },
    archive: { icon: Archive, color: 'text-gray-400' }
  }

  const { icon: Icon, color } = config[action]

  return (
    <div
      ref={setNodeRef}
      className={`flex items-center gap-2 px-3 py-2 rounded-lg border-2 border-dashed transition-all duration-200 ${
        isOver
          ? 'border-white bg-white/20 scale-105'
          : 'border-white/50 bg-black/30'
      }`}
    >
      <Icon className={`w-4 h-4 ${color}`} />
      <span className="text-white text-sm font-medium capitalize">{action}</span>
    </div>
  )
}