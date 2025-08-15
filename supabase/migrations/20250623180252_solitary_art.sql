/*
  # Reset Categories and Add Default Categories

  1. Changes
    - Delete all existing categories
    - Create default categories for all users
    - Ensure proper RLS policies are in place
    - Add default categories that work for everyone

  2. Default Categories
    - Personal (Blue) - For personal notes and thoughts
    - Work (Green) - For work-related notes  
    - Study (Purple) - For educational content
    - Ideas (Orange) - For creative ideas and inspiration
    - Projects (Red) - For project-related notes
    - Health (Teal) - For health and wellness notes

  3. Security
    - Categories are user-specific
    - RLS policies ensure users only see their own categories
*/

-- First, delete all existing categories
DELETE FROM categories;

-- Function to create default categories for a user
CREATE OR REPLACE FUNCTION create_default_categories_for_user(user_uuid uuid)
RETURNS void AS $$
BEGIN
  INSERT INTO categories (name, color, icon, description, is_default, user_id) VALUES
    ('Personal', '#3B82F6', 'User', 'Personal notes and thoughts', true, user_uuid),
    ('Work', '#059669', 'Briefcase', 'Work-related notes and tasks', true, user_uuid),
    ('Study', '#7C3AED', 'GraduationCap', 'Educational content and learning', true, user_uuid),
    ('Ideas', '#F59E0B', 'Lightbulb', 'Creative ideas and inspiration', true, user_uuid),
    ('Projects', '#EF4444', 'Target', 'Project-related notes and planning', true, user_uuid),
    ('Health', '#14B8A6', 'Heart', 'Health and wellness notes', true, user_uuid);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create default categories for all existing users
DO $$
DECLARE
  user_record RECORD;
BEGIN
  FOR user_record IN 
    SELECT DISTINCT user_id 
    FROM notes 
    WHERE user_id IS NOT NULL
    UNION
    SELECT DISTINCT id as user_id
    FROM auth.users
  LOOP
    PERFORM create_default_categories_for_user(user_record.user_id);
  END LOOP;
END $$;

-- Create a trigger to automatically create default categories for new users
CREATE OR REPLACE FUNCTION handle_new_user_categories()
RETURNS trigger AS $$
BEGIN
  PERFORM create_default_categories_for_user(NEW.id);
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Drop the trigger if it exists and recreate it
DROP TRIGGER IF EXISTS on_auth_user_created_categories ON auth.users;
CREATE TRIGGER on_auth_user_created_categories
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user_categories();

-- Ensure RLS is enabled and policies are correct
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;

-- Drop existing policies and recreate them
DROP POLICY IF EXISTS "Users can view own categories" ON categories;
DROP POLICY IF EXISTS "Users can create own categories" ON categories;
DROP POLICY IF EXISTS "Users can update own categories" ON categories;
DROP POLICY IF EXISTS "Users can delete own categories" ON categories;

-- Recreate policies with proper names
CREATE POLICY "Users can view own categories" ON categories
  FOR SELECT TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create own categories" ON categories
  FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own categories" ON categories
  FOR UPDATE TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own categories" ON categories
  FOR DELETE TO authenticated
  USING (auth.uid() = user_id AND is_default = false);