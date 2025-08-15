import { useState, useEffect } from 'react'
import { supabase, Todo } from '../lib/supabase'
import { useAuth } from './useAuth'

export const useTodos = () => {
  const { user, loading: authLoading } = useAuth()
  const [todos, setTodos] = useState<Todo[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchTodos = async () => {
    if (!user) {
      setTodos([])
      setLoading(false)
      return
    }

    try {
      setLoading(true)
      setError(null)
      
      const { data, error } = await supabase
        .from('todos')
        .select('*')
        .eq('user_id', user.id)
        .order('is_pinned', { ascending: false })
        .order('is_completed', { ascending: true })
        .order('due_date', { ascending: true, nullsLast: true })
        .order('created_at', { ascending: false })

      if (error) throw error
      setTodos(data || [])
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred')
      console.error('Error fetching todos:', err)
    } finally {
      setLoading(false)
    }
  }

  const createTodo = async (todoData: Omit<Todo, 'id' | 'created_at' | 'updated_at' | 'user_id'>) => {
    try {
      if (!user) throw new Error('User not authenticated')

      const { data, error } = await supabase
        .from('todos')
        .insert([{
          ...todoData,
          user_id: user.id
        }])
        .select()
        .single()

      if (error) throw error
      setTodos(prev => [data, ...prev])
      return data
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create todo')
      throw err
    }
  }

  const updateTodo = async (id: string, updates: Partial<Todo>) => {
    try {
      const { data, error } = await supabase
        .from('todos')
        .update(updates)
        .eq('id', id)
        .eq('user_id', user?.id)
        .select()
        .single()

      if (error) throw error
      setTodos(prev => prev.map(todo => todo.id === id ? data : todo))
      return data
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update todo')
      throw err
    }
  }

  const deleteTodo = async (id: string) => {
    try {
      const { error } = await supabase
        .from('todos')
        .delete()
        .eq('id', id)
        .eq('user_id', user?.id)

      if (error) throw error
      setTodos(prev => prev.filter(todo => todo.id !== id))
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete todo')
      throw err
    }
  }

  const toggleComplete = async (id: string) => {
    const todo = todos.find(t => t.id === id)
    if (!todo) return

    await updateTodo(id, { is_completed: !todo.is_completed })
  }

  const togglePin = async (id: string) => {
    const todo = todos.find(t => t.id === id)
    if (!todo) return

    await updateTodo(id, { is_pinned: !todo.is_pinned })
  }

  const toggleFavorite = async (id: string) => {
    const todo = todos.find(t => t.id === id)
    if (!todo) return

    await updateTodo(id, { is_favorite: !todo.is_favorite })
  }

  const toggleArchive = async (id: string) => {
    const todo = todos.find(t => t.id === id)
    if (!todo) return

    await updateTodo(id, { is_archived: !todo.is_archived })
  }

  // Only fetch todos when user is authenticated and not loading
  useEffect(() => {
    if (!authLoading) {
      fetchTodos()
    }
  }, [user, authLoading])

  // Set up real-time subscription for todos
  useEffect(() => {
    if (!user) return

    const subscription = supabase
      .channel('todos_changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'todos',
          filter: `user_id=eq.${user.id}`
        },
        (payload) => {
          if (payload.eventType === 'INSERT') {
            setTodos(prev => [payload.new as Todo, ...prev])
          } else if (payload.eventType === 'UPDATE') {
            setTodos(prev => prev.map(todo => 
              todo.id === payload.new.id ? payload.new as Todo : todo
            ))
          } else if (payload.eventType === 'DELETE') {
            setTodos(prev => prev.filter(todo => todo.id !== payload.old.id))
          }
        }
      )
      .subscribe()

    return () => {
      subscription.unsubscribe()
    }
  }, [user])

  return {
    todos,
    loading: authLoading || loading,
    error,
    createTodo,
    updateTodo,
    deleteTodo,
    toggleComplete,
    togglePin,
    toggleFavorite,
    toggleArchive,
    refetch: fetchTodos
  }
}