/*
  # Create prediction_categories table and update vie_topics

  1. New Tables
    - `prediction_categories`
      - `id` (uuid, primary key) - Unique identifier
      - `name` (text) - Category name (e.g., "Trending Now", "Annoying Commercials")
      - `emoji` (text) - Emoji icon for the category (e.g., "🔥", "📺")
      - `sort_order` (integer) - Display order for categories
      - `is_active` (boolean) - Whether category is currently active
      - `created_at` (timestamptz) - When the category was created
      - `updated_at` (timestamptz) - Last update timestamp

  2. Changes to vie_topics
    - Add `category_id` (uuid) - Foreign key reference to prediction_categories
    - Keep existing `category` text field for backward compatibility

  3. Security
    - Enable RLS on `prediction_categories` table
    - Add policy for public read access
    - No write access for public users (managed by admin/system only)

  4. Seed Data
    - Insert initial categories: Trending Now, Annoying Commercials, Pop Culture Moments
*/

-- Create prediction_categories table
CREATE TABLE IF NOT EXISTS prediction_categories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  emoji text NOT NULL,
  sort_order integer NOT NULL DEFAULT 0,
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Add category_id to vie_topics if it doesn't exist
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'vie_topics' AND column_name = 'category_id'
  ) THEN
    ALTER TABLE vie_topics ADD COLUMN category_id uuid REFERENCES prediction_categories(id);
  END IF;
END $$;

-- Enable RLS
ALTER TABLE prediction_categories ENABLE ROW LEVEL SECURITY;

-- Public can read categories
CREATE POLICY "Anyone can view categories"
  ON prediction_categories
  FOR SELECT
  TO public
  USING (is_active = true);

-- Create index for sort order
CREATE INDEX IF NOT EXISTS idx_prediction_categories_sort_order ON prediction_categories(sort_order ASC);

-- Seed initial categories
INSERT INTO prediction_categories (name, emoji, sort_order) VALUES
  ('Trending Now', '🔥', 1),
  ('Annoying Commercials', '📺', 2),
  ('Pop Culture Moments', '🎬', 3),
  ('Celebrity Drama', '⭐', 4),
  ('Sports Highlights', '🏆', 5),
  ('Political Satire', '🎭', 6)
ON CONFLICT DO NOTHING;
