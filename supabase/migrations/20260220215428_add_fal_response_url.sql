/*
  # Add fal_response_url column

  1. Changes
    - Adds `fal_response_url` column to `videos` table to store the exact URL returned by fal.ai for fetching results
  
  2. Notes
    - This URL will be used by check-video-status to fetch the completed video result
    - The response_url is returned by fal.ai when a job is queued
*/

ALTER TABLE videos ADD COLUMN IF NOT EXISTS fal_response_url text;