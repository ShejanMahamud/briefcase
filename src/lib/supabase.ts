import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

// Get current user
export const getCurrentUser = async () => {
  const { data: { user } } = await supabase.auth.getUser()
  return user
}

// Auth functions
export const signUp = async (email: string, password: string) => {
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      emailRedirectTo: undefined
    }
  })
  return { data, error }
}

export const signIn = async (email: string, password: string) => {
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password
  })
  return { data, error }
}

export const signOut = async () => {
  const { error } = await supabase.auth.signOut()
  return { error }
}

export type Note = {
  id: string
  title: string
  content: string
  category_id?: string
  tags: string[]
  is_pinned: boolean
  is_archived: boolean
  is_favorite: boolean
  priority: 'low' | 'medium' | 'high'
  word_count: number
  reading_time: number
  version: number
  is_encrypted: boolean
  created_at: string
  updated_at: string
  user_id: string
}

export type Category = {
  id: string
  name: string
  color: string
  icon: string
  description?: string
  is_default: boolean
  created_at: string
  updated_at: string
  user_id: string
}

export type Todo = {
  id: string
  title: string
  description: string
  is_completed: boolean
  priority: 'low' | 'medium' | 'high'
  due_date?: string
  category_id?: string
  tags: string[]
  is_pinned: boolean
  is_favorite: boolean
  is_archived: boolean
  created_at: string
  updated_at: string
  user_id: string
}

export type Database = {
  public: {
    Tables: {
      notes: {
        Row: Note
        Insert: Omit<Note, 'id' | 'created_at' | 'updated_at'>
        Update: Partial<Omit<Note, 'id' | 'created_at' | 'updated_at'>>
      }
      categories: {
        Row: Category
        Insert: Omit<Category, 'id' | 'created_at' | 'updated_at'>
        Update: Partial<Omit<Category, 'id' | 'created_at' | 'updated_at'>>
      }
      todos: {
        Row: Todo
        Insert: Omit<Todo, 'id' | 'created_at' | 'updated_at'>
        Update: Partial<Omit<Todo, 'id' | 'created_at' | 'updated_at'>>
      }
    }
  }
}