/*
  # Add tier column to videos table

  1. Changes
    - Add `tier` column to `videos` table with type text
    - Set default value to 'pro' for existing rows
    - Add check constraint to ensure only valid tier values

  2. Notes
    - This migration adds support for tiered pricing (quick, pro, ultra)
    - Existing videos will default to 'pro' tier
*/

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'videos' AND column_name = 'tier'
  ) THEN
    ALTER TABLE videos ADD COLUMN tier text NOT NULL DEFAULT 'pro';
    
    ALTER TABLE videos ADD CONSTRAINT videos_tier_check 
      CHECK (tier IN ('quick', 'pro', 'ultra'));
  END IF;
END $$;