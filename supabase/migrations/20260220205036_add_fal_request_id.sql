/*
  # Add fal.ai request ID tracking

  1. Changes
    - Add `fal_request_id` column to `videos` table to track async video generation jobs
  
  2. Notes
    - This column stores the fal.ai queue request ID for polling video generation status
*/

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'videos' AND column_name = 'fal_request_id'
  ) THEN
    ALTER TABLE videos ADD COLUMN fal_request_id text;
  END IF;
END $$;
