/*
  # Update Tier Structure and Add Usage Tracking

  1. Schema Changes
    - Update existing tier values to new structure
    - Update `tier` column constraint to only allow 'free' and 'video'
    - Set default tier to 'free'

  2. New Table
    - `user_usage`
      - `email` (text, primary key)
      - `free_generations_used` (integer, default 0)
      - `last_generation_at` (timestamptz)
      - `created_at` (timestamptz, default now())

  3. Security
    - Enable RLS on user_usage table
    - Allow users to read their own usage stats
    - Allow inserts for tracking

  4. Notes
    - Users get 2 free roast generations (audio + script)
    - After 2 free tries, they must upgrade to Video tier ($4.99)
    - Free tier: script + audio via Claude Haiku + ElevenLabs
    - Video tier: script + audio + video via WAN 2.1
*/

-- Create user_usage table for tracking free generations
CREATE TABLE IF NOT EXISTS user_usage (
  email text PRIMARY KEY,
  free_generations_used integer NOT NULL DEFAULT 0,
  last_generation_at timestamptz,
  created_at timestamptz DEFAULT now()
);

-- Enable RLS on user_usage
ALTER TABLE user_usage ENABLE ROW LEVEL SECURITY;

-- Allow anyone to manage their own usage
CREATE POLICY "Anyone can manage their own usage"
  ON user_usage
  FOR ALL
  TO anon
  USING (email = (current_setting('request.jwt.claims', true)::json->>'email'))
  WITH CHECK (email = (current_setting('request.jwt.claims', true)::json->>'email'));

-- Drop old constraint if it exists
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'videos_tier_check'
  ) THEN
    ALTER TABLE videos DROP CONSTRAINT videos_tier_check;
  END IF;
END $$;

-- Update existing tier values to new structure
-- Map: quick -> free, pro -> video, ultra -> video
UPDATE videos 
SET tier = CASE 
  WHEN tier = 'quick' THEN 'free'
  WHEN tier IN ('pro', 'ultra') THEN 'video'
  ELSE 'free'
END
WHERE tier NOT IN ('free', 'video');

-- Add new constraint with updated tier values
ALTER TABLE videos ADD CONSTRAINT videos_tier_check 
  CHECK (tier IN ('free', 'video'));

-- Update default tier to 'free'
ALTER TABLE videos ALTER COLUMN tier SET DEFAULT 'free';