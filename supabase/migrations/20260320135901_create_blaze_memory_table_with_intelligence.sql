/*
  # Create Blaze Memory Intelligence System

  This migration creates the `blaze_memory` table to store comprehensive creator intelligence and learning data for the Blaze AI system.

  ## 1. New Tables
    - `blaze_memory`
      - `user_id` (uuid, primary key) - References auth.users, one memory per user
      - `user_email` (text) - User's email for quick lookups
      
      ### Creator Profile & Content Strategy
      - `content_niche` (text) - Creator's primary content niche/category
      - `primary_platform` (text) - Main platform for content distribution
      - `secondary_platforms` (text[]) - Additional platforms where content is shared
      - `audience_size` (integer) - Total follower/subscriber count
      - `posting_frequency` (text) - How often creator posts (e.g., "daily", "3x/week")
      - `creator_voice` (text) - Unique voice/personality traits
      - `audience_relationship` (text) - How creator relates to their audience
      - `success_definition` (text) - What success means for this creator
      
      ### Performance Metrics & Analytics
      - `total_videos_generated` (integer) - Lifetime video count, default 0
      - `total_performance_submissions` (integer) - Number of performance reports submitted, default 0
      - `avg_views_30d` (bigint) - Average views over last 30 days
      - `best_performing_trigger` (text) - Highest performing viral trigger type
      - `best_performing_angle` (text) - Most effective content angle
      - `best_performing_hook_style` (text) - Most engaging hook style
      - `avg_earnings_per_video` (decimal) - Average revenue per video
      - `platform_roi_total` (decimal) - Total return on investment, default 0
      
      ### Advanced Performance Intelligence
      - `trigger_performance` (jsonb) - Detailed performance data by trigger type
      - `length_performance` (jsonb) - Performance metrics by video length
      - `preferred_duration_by_trigger` (jsonb) - Optimal duration for each trigger
      - `best_post_time_1` (text) - Primary optimal posting time
      - `best_post_time_2` (text) - Secondary optimal posting time
      - `audience_peak_days` (text[]) - Days when audience is most active
      
      ### Session & Activity Tracking
      - `last_session_direction` (text) - Most recent conversation direction
      - `preferred_blaze_mode` (text) - Preferred interaction mode, default 'mission'
      - `session_count` (integer) - Total number of sessions, default 0
      - `last_session_at` (timestamptz) - Timestamp of last session
      - `last_topic_name` (text) - Most recently discussed topic
      - `last_vie_score` (decimal) - VIE score of last generated video
      - `last_video_url` (text) - URL of most recent video
      - `last_video_duration_seconds` (integer) - Duration of last video in seconds
      
      ### Intelligence System
      - `intelligence_accuracy_pct` (decimal) - Accuracy percentage of AI predictions
      - `intelligence_badge_tier` (text) - Badge level (none/bronze/silver/gold/platinum), default 'none'
      
      ### Timestamps
      - `created_at` (timestamptz) - Record creation timestamp
      - `updated_at` (timestamptz) - Last update timestamp

  ## 2. Security
    - Enable RLS on `blaze_memory` table
    - Add policy for authenticated users to read their own memory
    - Add policy for authenticated users to insert their own memory
    - Add policy for authenticated users to update their own memory
    - Add policy for authenticated users to delete their own memory

  ## 3. Notes
    - All fields are nullable to support gradual data collection
    - JSONB fields allow flexible storage of complex performance data
    - Array fields support multiple values (platforms, days, etc.)
    - Default values provided where appropriate to ensure data consistency
    - One memory record per user (user_id is primary key)
*/

CREATE TABLE IF NOT EXISTS blaze_memory (
  user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  user_email text NOT NULL,
  
  content_niche text,
  primary_platform text,
  secondary_platforms text[],
  audience_size integer,
  posting_frequency text,
  creator_voice text,
  audience_relationship text,
  success_definition text,
  
  total_videos_generated integer DEFAULT 0,
  total_performance_submissions integer DEFAULT 0,
  avg_views_30d bigint,
  best_performing_trigger text,
  best_performing_angle text,
  best_performing_hook_style text,
  avg_earnings_per_video decimal,
  platform_roi_total decimal DEFAULT 0,
  
  trigger_performance jsonb,
  length_performance jsonb,
  preferred_duration_by_trigger jsonb,
  best_post_time_1 text,
  best_post_time_2 text,
  audience_peak_days text[],
  
  last_session_direction text,
  preferred_blaze_mode text DEFAULT 'mission',
  session_count integer DEFAULT 0,
  last_session_at timestamptz,
  last_topic_name text,
  last_vie_score decimal,
  last_video_url text,
  last_video_duration_seconds integer,
  
  intelligence_accuracy_pct decimal,
  intelligence_badge_tier text DEFAULT 'none',
  
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE blaze_memory ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can read own blaze memory"
  ON blaze_memory
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own blaze memory"
  ON blaze_memory
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own blaze memory"
  ON blaze_memory
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own blaze memory"
  ON blaze_memory
  FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);