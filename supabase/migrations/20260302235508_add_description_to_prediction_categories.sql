/*
  # Add description column to prediction_categories

  1. Changes
    - Add `description` (text) column to prediction_categories table
    - Update existing categories with descriptions
    - Add 2 more categories to reach 8 total

  2. Notes
    - Description provides one-line context for each category
    - Helps users understand what type of content falls into each category
*/

-- Add description column if it doesn't exist
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'prediction_categories' AND column_name = 'description'
  ) THEN
    ALTER TABLE prediction_categories ADD COLUMN description text;
  END IF;
END $$;

-- Update existing categories with descriptions
UPDATE prediction_categories SET description = 'Hottest viral moments happening right now' WHERE name = 'Trending Now';
UPDATE prediction_categories SET description = 'Cringey ads everyone''s talking about' WHERE name = 'Annoying Commercials';
UPDATE prediction_categories SET description = 'Viral celebrity & entertainment moments' WHERE name = 'Pop Culture Moments';
UPDATE prediction_categories SET description = 'Celebrity feuds & scandals making waves' WHERE name = 'Celebrity Drama';
UPDATE prediction_categories SET description = 'Epic plays & controversial calls' WHERE name = 'Sports Highlights';
UPDATE prediction_categories SET description = 'News & politics ripe for satire' WHERE name = 'Political Satire';

-- Add 2 more categories to reach 8 total
INSERT INTO prediction_categories (name, emoji, sort_order, description) VALUES
  ('Tech Fails', '💻', 7, 'Product launches & tech disasters gone viral'),
  ('Internet Culture', '🌐', 8, 'Memes, trends & online drama')
ON CONFLICT DO NOTHING;
