/*
  # Create Todos Table

  1. New Tables
    - `todos`
      - `id` (uuid, primary key)
      - `title` (text, required)
      - `description` (text, optional)
      - `is_completed` (boolean, default false)
      - `priority` (text, enum: low/medium/high, default medium)
      - `due_date` (timestamptz, optional)
      - `category_id` (uuid, foreign key to categories)
      - `tags` (text array, default empty)
      - `is_pinned` (boolean, default false)
      - `created_at` (timestamptz, default now)
      - `updated_at` (timestamptz, default now)
      - `user_id` (uuid, foreign key to auth.users)

  2. Security
    - Enable RLS on `todos` table
    - Add policies for authenticated users to manage their own todos

  3. Indexes
    - Index on user_id for performance
    - Index on due_date for sorting
    - Index on is_completed for filtering
    - GIN index on tags for search
*/

-- Create todos table
CREATE TABLE IF NOT EXISTS todos (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  description text DEFAULT '',
  is_completed boolean DEFAULT false,
  priority text DEFAULT 'medium' CHECK (priority IN ('low', 'medium', 'high')),
  due_date timestamptz,
  category_id uuid REFERENCES categories(id) ON DELETE SET NULL,
  tags text[] DEFAULT '{}',
  is_pinned boolean DEFAULT false,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE
);

-- Enable RLS
ALTER TABLE todos ENABLE ROW LEVEL SECURITY;

-- Create policies
CREATE POLICY "Users can view own todos"
  ON todos
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create own todos"
  ON todos
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own todos"
  ON todos
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own todos"
  ON todos
  FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_todos_user_id ON todos USING btree (user_id);
CREATE INDEX IF NOT EXISTS idx_todos_due_date ON todos USING btree (due_date);
CREATE INDEX IF NOT EXISTS idx_todos_is_completed ON todos USING btree (is_completed);
CREATE INDEX IF NOT EXISTS idx_todos_category_id ON todos USING btree (category_id);
CREATE INDEX IF NOT EXISTS idx_todos_tags ON todos USING gin (tags);
CREATE INDEX IF NOT EXISTS idx_todos_created_at ON todos USING btree (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_todos_updated_at ON todos USING btree (updated_at DESC);

-- Create updated_at trigger
CREATE TRIGGER update_todos_updated_at
  BEFORE UPDATE ON todos
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();