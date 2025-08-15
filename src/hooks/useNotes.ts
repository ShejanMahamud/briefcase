import { useState, useEffect } from 'react'
import { supabase, Note } from '../lib/supabase'
import { useAuth } from './useAuth'

export const useNotes = () => {
  const { user, loading: authLoading } = useAuth()
  const [notes, setNotes] = useState<Note[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchNotes = async () => {
    if (!user) {
      setNotes([])
      setLoading(false)
      return
    }

    try {
      setLoading(true)
      setError(null)
      
      const { data, error } = await supabase
        .from('notes')
        .select('*')
        .eq('user_id', user.id)
        .order('updated_at', { ascending: false })

      if (error) throw error
      setNotes(data || [])
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred')
      console.error('Error fetching notes:', err)
    } finally {
      setLoading(false)
    }
  }

  const createNote = async (noteData: Omit<Note, 'id' | 'created_at' | 'updated_at' | 'user_id' | 'word_count' | 'reading_time' | 'version'>) => {
    try {
      if (!user) throw new Error('User not authenticated')

      // Calculate word count and reading time
      const wordCount = noteData.content.split(/\s+/).filter(word => word.length > 0).length
      const readingTime = Math.ceil(wordCount / 200) // Assuming 200 words per minute

      const { data, error } = await supabase
        .from('notes')
        .insert([{
          ...noteData,
          user_id: user.id,
          word_count: wordCount,
          reading_time: readingTime,
          version: 1
        }])
        .select()
        .single()

      if (error) throw error
      setNotes(prev => [data, ...prev])
      return data
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create note')
      throw err
    }
  }

  const updateNote = async (id: string, updates: Partial<Note>) => {
    try {
      // Calculate word count and reading time if content is being updated
      const updateData = { ...updates }
      if (updates.content !== undefined) {
        const wordCount = updates.content.split(/\s+/).filter(word => word.length > 0).length
        updateData.word_count = wordCount
        updateData.reading_time = Math.ceil(wordCount / 200)
      }

      const { data, error } = await supabase
        .from('notes')
        .update(updateData)
        .eq('id', id)
        .eq('user_id', user?.id)
        .select()
        .single()

      if (error) throw error
      setNotes(prev => prev.map(note => note.id === id ? data : note))
      return data
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update note')
      throw err
    }
  }

  const deleteNote = async (id: string) => {
    try {
      const { error } = await supabase
        .from('notes')
        .delete()
        .eq('id', id)
        .eq('user_id', user?.id)

      if (error) throw error
      setNotes(prev => prev.filter(note => note.id !== id))
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete note')
      throw err
    }
  }

  const toggleFavorite = async (id: string) => {
    const note = notes.find(n => n.id === id)
    if (!note) return

    await updateNote(id, { is_favorite: !note.is_favorite })
  }

  const togglePin = async (id: string) => {
    const note = notes.find(n => n.id === id)
    if (!note) return

    await updateNote(id, { is_pinned: !note.is_pinned })
  }

  const toggleArchive = async (id: string) => {
    const note = notes.find(n => n.id === id)
    if (!note) return

    await updateNote(id, { is_archived: !note.is_archived })
  }

  // Only fetch notes when user is authenticated and not loading
  useEffect(() => {
    if (!authLoading) {
      fetchNotes()
    }
  }, [user, authLoading])

  // Set up real-time subscription for notes
  useEffect(() => {
    if (!user) return

    const subscription = supabase
      .channel('notes_changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'notes',
          filter: `user_id=eq.${user.id}`
        },
        (payload) => {
          if (payload.eventType === 'INSERT') {
            setNotes(prev => [payload.new as Note, ...prev])
          } else if (payload.eventType === 'UPDATE') {
            setNotes(prev => prev.map(note => 
              note.id === payload.new.id ? payload.new as Note : note
            ))
          } else if (payload.eventType === 'DELETE') {
            setNotes(prev => prev.filter(note => note.id !== payload.old.id))
          }
        }
      )
      .subscribe()

    return () => {
      subscription.unsubscribe()
    }
  }, [user])

  return {
    notes,
    loading: authLoading || loading,
    error,
    createNote,
    updateNote,
    deleteNote,
    toggleFavorite,
    togglePin,
    toggleArchive,
    refetch: fetchNotes
  }
}