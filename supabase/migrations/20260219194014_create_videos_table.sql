/*
  # Create Videos Table for Roast Video Generation

  1. New Tables
    - `videos`
      - `id` (uuid, primary key, auto-generated)
      - `user_email` (text, stores user email for delivery)
      - `subject_name` (text, who is being roasted)
      - `roast_style` (text, selected roast style)
      - `voice_style` (text, selected voice style)
      - `script_text` (text, generated roast script)
      - `audio_url` (text, URL to generated audio file)
      - `video_url` (text, URL to final rendered video)
      - `status` (text, tracks generation status: pending/processing/complete/failed)
      - `created_at` (timestamptz, default now())

  2. Storage
    - Create storage bucket for videos and audio files

  3. Security
    - Enable RLS on videos table
    - Allow users to insert their own videos
    - Allow users to read videos by email
    - Public read access for completed videos by ID (for sharing)
*/

-- Create videos table
CREATE TABLE IF NOT EXISTS videos (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_email text NOT NULL,
  subject_name text NOT NULL,
  roast_style text NOT NULL,
  voice_style text NOT NULL,
  script_text text,
  audio_url text,
  video_url text,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'processing', 'complete', 'failed')),
  created_at timestamptz DEFAULT now()
);

-- Enable RLS
ALTER TABLE videos ENABLE ROW LEVEL SECURITY;

-- Allow anyone to insert videos (no auth yet, just email collection)
CREATE POLICY "Anyone can create videos"
  ON videos
  FOR INSERT
  TO anon
  WITH CHECK (true);

-- Allow users to read their own videos by email
CREATE POLICY "Users can read own videos by email"
  ON videos
  FOR SELECT
  TO anon
  USING (user_email = current_setting('request.jwt.claims', true)::json->>'email');

-- Allow reading completed videos by ID (for sharing)
CREATE POLICY "Anyone can read completed videos"
  ON videos
  FOR SELECT
  TO anon
  USING (status = 'complete');

-- Create storage bucket for videos
INSERT INTO storage.buckets (id, name, public)
VALUES ('roast-videos', 'roast-videos', true)
ON CONFLICT (id) DO NOTHING;

-- Storage policies for public read access
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE schemaname = 'storage' 
    AND tablename = 'objects' 
    AND policyname = 'Public read access for roast videos'
  ) THEN
    CREATE POLICY "Public read access for roast videos"
      ON storage.objects
      FOR SELECT
      TO anon
      USING (bucket_id = 'roast-videos');
  END IF;
END $$;

-- Allow service role to upload files
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE schemaname = 'storage' 
    AND tablename = 'objects' 
    AND policyname = 'Service role can upload videos'
  ) THEN
    CREATE POLICY "Service role can upload videos"
      ON storage.objects
      FOR INSERT
      TO service_role
      WITH CHECK (bucket_id = 'roast-videos');
  END IF;
END $$;