/*
  # Create vie_topics table for trending content

  1. New Tables
    - `vie_topics`
      - `id` (uuid, primary key) - Unique identifier
      - `topic_name` (text) - Name of the trending topic
      - `virality_score` (integer) - Score from 0-100 indicating virality potential
      - `comedy_angle` (text) - Suggested comedy angle for roasting
      - `why_trending` (text) - Explanation of why this topic is trending
      - `suggested_prompt` (text) - AI prompt suggestion for content creation
      - `hashtags` (text[]) - Array of trending hashtags
      - `category` (text) - Content category
      - `comedy_style` (text) - Style of comedy (e.g., news_satire, celebrity_roast)
      - `platform` (text) - Primary platform where trending (e.g., TikTok, YouTube)
      - `trajectory` (text) - Trending direction (rising, stable, declining)
      - `videos` (jsonb) - Array of video objects with TikTok embeds and metadata
      - `created_at` (timestamptz) - When the topic was added
      - `updated_at` (timestamptz) - Last update timestamp
  
  2. Security
    - Enable RLS on `vie_topics` table
    - Add policy for public read access (trending content is public)
    - No write access for public users (managed by admin/system only)
*/

CREATE TABLE IF NOT EXISTS vie_topics (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  topic_name text NOT NULL,
  virality_score integer NOT NULL DEFAULT 0,
  comedy_angle text,
  why_trending text,
  suggested_prompt text,
  hashtags text[] DEFAULT '{}',
  category text,
  comedy_style text,
  platform text DEFAULT 'TikTok',
  trajectory text DEFAULT 'rising',
  videos jsonb DEFAULT '[]'::jsonb,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE vie_topics ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view trending topics"
  ON vie_topics
  FOR SELECT
  TO public
  USING (true);

CREATE INDEX IF NOT EXISTS idx_vie_topics_virality_score ON vie_topics(virality_score DESC);
CREATE INDEX IF NOT EXISTS idx_vie_topics_created_at ON vie_topics(created_at DESC);
