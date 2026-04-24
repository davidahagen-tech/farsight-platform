/*
  # Add Viral Brain Enhanced Fields
  
  1. New Columns Added to vie_topics
    - `roast_prompt` (text) - Suggested roast angle/prompt for creators
    - `search_volume` (integer) - Number of searches for this topic
    - `momentum` (text) - Trend momentum: exploding, rising, steady, fading
    - `content_format` (text) - Best content format for this topic
    - `scanned_at` (timestamptz) - When this topic was last scanned
    - `is_active` (boolean) - Whether this topic is currently active/visible
  
  2. Changes
    - Added default values for new fields
    - is_active defaults to true for all existing records
    - scanned_at defaults to current timestamp
*/

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'vie_topics' AND column_name = 'roast_prompt'
  ) THEN
    ALTER TABLE vie_topics ADD COLUMN roast_prompt text;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'vie_topics' AND column_name = 'search_volume'
  ) THEN
    ALTER TABLE vie_topics ADD COLUMN search_volume integer DEFAULT 0;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'vie_topics' AND column_name = 'momentum'
  ) THEN
    ALTER TABLE vie_topics ADD COLUMN momentum text DEFAULT 'steady';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'vie_topics' AND column_name = 'content_format'
  ) THEN
    ALTER TABLE vie_topics ADD COLUMN content_format text DEFAULT 'short-form';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'vie_topics' AND column_name = 'scanned_at'
  ) THEN
    ALTER TABLE vie_topics ADD COLUMN scanned_at timestamptz DEFAULT now();
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'vie_topics' AND column_name = 'is_active'
  ) THEN
    ALTER TABLE vie_topics ADD COLUMN is_active boolean DEFAULT true;
  END IF;
END $$;

UPDATE vie_topics
SET 
  scanned_at = COALESCE(scanned_at, updated_at, created_at, now()),
  is_active = COALESCE(is_active, true),
  momentum = COALESCE(momentum, 
    CASE 
      WHEN virality_score >= 90 THEN 'exploding'
      WHEN virality_score >= 70 THEN 'rising'
      WHEN virality_score >= 50 THEN 'steady'
      ELSE 'fading'
    END
  ),
  search_volume = COALESCE(search_volume, virality_score * 10000),
  content_format = COALESCE(content_format, 'short-form')
WHERE scanned_at IS NULL OR is_active IS NULL OR momentum IS NULL OR search_volume IS NULL OR content_format IS NULL;
