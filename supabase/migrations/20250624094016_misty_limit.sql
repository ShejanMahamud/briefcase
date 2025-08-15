/*
  # Add favorites and archived features to todos

  1. Changes
    - Add is_favorite column to todos table
    - Add is_archived column to todos table
    - Update existing todos to have default values

  2. Security
    - No changes to RLS policies needed as they already cover all columns
*/

-- Add new columns to todos table
DO $$
BEGIN
  -- Add is_favorite column if it doesn't exist
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'todos' AND column_name = 'is_favorite'
  ) THEN
    ALTER TABLE todos ADD COLUMN is_favorite boolean DEFAULT false;
  END IF;

  -- Add is_archived column if it doesn't exist
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'todos' AND column_name = 'is_archived'
  ) THEN
    ALTER TABLE todos ADD COLUMN is_archived boolean DEFAULT false;
  END IF;
END $$;

-- Update existing todos to have default values
UPDATE todos 
SET 
  is_favorite = COALESCE(is_favorite, false),
  is_archived = COALESCE(is_archived, false)
WHERE is_favorite IS NULL OR is_archived IS NULL;