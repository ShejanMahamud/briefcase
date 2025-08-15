import React, { useState } from 'react'
import { X, Plus, Edit, Trash2, Palette, Type, Save, Folder, BookOpen, FileText, Briefcase, GraduationCap, Heart, Star, Tag, Coffee, Home, Car, Plane, Camera, Music, Code, Lightbulb, Target, User, AlertTriangle } from 'lucide-react'
import { Category } from '../lib/supabase'
import { ConfirmationModal } from './ConfirmationModal'
import { NotificationToast } from './NotificationToast'
import { useConfirmation } from '../hooks/useConfirmation'
import { useNotification } from '../hooks/useNotification'

interface CategoryManagerProps {
  isOpen: boolean
  onClose: () => void
  categories: Category[]
  onCreateCategory: (name: string, color: string, icon: string, description?: string) => Promise<void>
  onUpdateCategory: (id: string, updates: Partial<Category>) => Promise<void>
  onDeleteCategory: (id: string) => Promise<void>
}

const PRESET_COLORS = [
  '#EF4444', '#F97316', '#F59E0B', '#EAB308', '#84CC16',
  '#22C55E', '#10B981', '#14B8A6', '#06B6D4', '#0EA5E9',
  '#3B82F6', '#6366F1', '#8B5CF6', '#A855F7', '#D946EF',
  '#EC4899', '#F43F5E', '#64748B', '#6B7280', '#374151'
]

const ICON_COMPONENTS = {
  Folder, BookOpen, FileText, Briefcase, GraduationCap,
  Heart, Star, Tag, Coffee, Home, Car, Plane,
  Camera, Music, Code, Palette, Lightbulb, Target, User
}

const PRESET_ICONS = Object.keys(ICON_COMPONENTS)

export const CategoryManager: React.FC<CategoryManagerProps> = ({
  isOpen,
  onClose,
  categories,
  onCreateCategory,
  onUpdateCategory,
  onDeleteCategory
}) => {
  const [showForm, setShowForm] = useState(false)
  const [editingCategory, setEditingCategory] = useState<Category | null>(null)
  const [formData, setFormData] = useState({
    name: '',
    color: PRESET_COLORS[0],
    icon: PRESET_ICONS[0],
    description: ''
  })
  const [loading, setLoading] = useState(false)
  
  const { confirmation, showConfirmation, hideConfirmation, handleConfirm } = useConfirmation()
  const { notification, hideNotification, showSuccess, showError, showWarning } = useNotification()

  if (!isOpen) return null

  const resetForm = () => {
    setFormData({
      name: '',
      color: PRESET_COLORS[0],
      icon: PRESET_ICONS[0],
      description: ''
    })
    setEditingCategory(null)
    setShowForm(false)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!formData.name.trim()) {
      showWarning('Name required', 'Category name is required')
      return
    }

    setLoading(true)
    
    try {
      if (editingCategory) {
        await onUpdateCategory(editingCategory.id, formData)
        showSuccess('Category updated', 'Category has been updated successfully')
      } else {
        await onCreateCategory(formData.name, formData.color, formData.icon, formData.description)
        showSuccess('Category created', 'New category has been created successfully')
      }
      resetForm()
    } catch (error) {
      console.error('Error saving category:', error)
      showError('Save failed', error instanceof Error ? error.message : 'Failed to save category. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const handleEdit = (category: Category) => {
    if (category.is_default) {
      showWarning('Cannot edit', 'Default categories cannot be edited')
      return
    }
    
    setFormData({
      name: category.name,
      color: category.color,
      icon: category.icon,
      description: category.description || ''
    })
    setEditingCategory(category)
    setShowForm(true)
  }

  const handleDeleteClick = (category: Category) => {
    if (category.is_default) {
      showWarning('Cannot delete', 'Default categories cannot be deleted')
      return
    }

    showConfirmation({
      title: 'Delete Category',
      message: `Are you sure you want to delete "${category.name}"? Notes in this category will be uncategorized. This action cannot be undone.`,
      confirmText: 'Delete Category',
      cancelText: 'Keep Category',
      type: 'danger',
      icon: 'delete',
      onConfirm: async () => {
        try {
          await onDeleteCategory(category.id)
          showSuccess('Category deleted', 'Category has been permanently deleted')
        } catch (error) {
          console.error('Error deleting category:', error)
          showError('Delete failed', error instanceof Error ? error.message : 'Failed to delete category. Please try again.')
        }
      }
    })
  }

  const renderIcon = (iconName: string, className: string = "w-4 h-4") => {
    const IconComponent = ICON_COMPONENTS[iconName as keyof typeof ICON_COMPONENTS]
    return IconComponent ? <IconComponent className={className} /> : <Folder className={className} />
  }

  return (
    <>
      <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
        <div className="bg-white/95 dark:bg-gray-900/95 backdrop-blur-xl rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden border border-gray-200/50 dark:border-gray-700/50">
          {/* Header */}
          <div className="flex items-center justify-between p-6 border-b border-gray-200/50 dark:border-gray-700/50 bg-gradient-to-r from-blue-50/50 to-purple-50/50 dark:from-blue-900/20 dark:to-purple-900/20">
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
              Manage Categories
            </h2>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setShowForm(true)}
                className="flex items-center gap-2 px-3 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors text-sm"
              >
                <Plus className="w-4 h-4" />
                New Category
              </button>
              <button
                onClick={onClose}
                className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-500 dark:text-gray-400"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          <div className="p-6 overflow-y-auto max-h-[calc(90vh-140px)]">
            {showForm && (
              <form onSubmit={handleSubmit} className="mb-6 p-6 bg-gray-50 dark:bg-gray-700 rounded-lg border border-gray-200 dark:border-gray-600">
                <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4">
                  {editingCategory ? 'Edit Category' : 'Create New Category'}
                </h3>
                
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Name *
                    </label>
                    <input
                      type="text"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
                      placeholder="Category name"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Description
                    </label>
                    <input
                      type="text"
                      value={formData.description}
                      onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
                      placeholder="Brief description (optional)"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Color
                    </label>
                    <div className="grid grid-cols-10 gap-2">
                      {PRESET_COLORS.map((color) => (
                        <button
                          key={color}
                          type="button"
                          onClick={() => setFormData({ ...formData, color })}
                          className={`w-8 h-8 rounded-full border-2 transition-all hover:scale-110 ${
                            formData.color === color 
                              ? 'border-gray-900 dark:border-white scale-110 shadow-lg' 
                              : 'border-gray-300 dark:border-gray-600'
                          }`}
                          style={{ backgroundColor: color }}
                          title={color}
                        />
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Icon
                    </label>
                    <div className="grid grid-cols-6 gap-2">
                      {PRESET_ICONS.map((icon) => (
                        <button
                          key={icon}
                          type="button"
                          onClick={() => setFormData({ ...formData, icon })}
                          className={`p-3 rounded-lg border transition-all hover:scale-105 ${
                            formData.icon === icon
                              ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 scale-105'
                              : 'border-gray-300 dark:border-gray-600 hover:bg-gray-100 dark:hover:bg-gray-600 text-gray-600 dark:text-gray-400'
                          }`}
                          title={icon}
                        >
                          {renderIcon(icon)}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="flex gap-2 pt-2">
                    <button
                      type="submit"
                      disabled={loading || !formData.name.trim()}
                      className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white rounded-lg transition-colors"
                    >
                      {loading ? (
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                      ) : (
                        <Save className="w-4 h-4" />
                      )}
                      {editingCategory ? 'Update Category' : 'Create Category'}
                    </button>
                    <button
                      type="button"
                      onClick={resetForm}
                      className="px-4 py-2 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              </form>
            )}

            <div className="space-y-3">
              {categories.length === 0 ? (
                <div className="text-center py-12">
                  <Palette className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">No categories yet</h3>
                  <p className="text-gray-500 dark:text-gray-400 mb-4">Create your first category to organize your notes</p>
                  <button
                    onClick={() => setShowForm(true)}
                    className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors mx-auto"
                  >
                    <Plus className="w-4 h-4" />
                    Create Category
                  </button>
                </div>
              ) : (
                <>
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-medium text-gray-900 dark:text-white">
                      Categories ({categories.length})
                    </h3>
                  </div>
                  {categories.map((category) => (
                    <div
                      key={category.id}
                      className="flex items-center justify-between p-4 bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg hover:shadow-sm transition-shadow"
                    >
                      <div className="flex items-center gap-4">
                        <div className="flex items-center gap-3">
                          <div
                            className="w-6 h-6 rounded-full flex items-center justify-center"
                            style={{ backgroundColor: category.color }}
                          >
                            {renderIcon(category.icon, "w-3 h-3 text-white")}
                          </div>
                          <div>
                            <h4 className="font-medium text-gray-900 dark:text-white">
                              {category.name}
                            </h4>
                            {category.description && (
                              <p className="text-sm text-gray-500 dark:text-gray-400">
                                {category.description}
                              </p>
                            )}
                          </div>
                        </div>
                        {category.is_default && (
                          <span className="px-2 py-1 bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-300 rounded-full text-xs font-medium">
                            Default
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => handleEdit(category)}
                          className={`p-2 rounded-lg transition-colors ${
                            category.is_default
                              ? 'text-gray-300 dark:text-gray-600 cursor-not-allowed'
                              : 'hover:bg-gray-100 dark:hover:bg-gray-600 text-gray-500 dark:text-gray-400 hover:text-blue-600 dark:hover:text-blue-400'
                          }`}
                          title={category.is_default ? 'Default categories cannot be edited' : 'Edit category'}
                          disabled={category.is_default}
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDeleteClick(category)}
                          className={`p-2 rounded-lg transition-colors ${
                            category.is_default
                              ? 'text-gray-300 dark:text-gray-600 cursor-not-allowed'
                              : 'hover:bg-gray-100 dark:hover:bg-gray-600 text-gray-500 dark:text-gray-400 hover:text-red-600 dark:hover:text-red-400'
                          }`}
                          title={category.is_default ? 'Default categories cannot be deleted' : 'Delete category'}
                          disabled={category.is_default}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </>
              )}
            </div>
          </div>
        </div>
      </div>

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