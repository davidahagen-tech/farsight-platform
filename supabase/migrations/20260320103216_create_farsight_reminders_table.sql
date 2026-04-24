/*
  # Create farsight_reminders table

  1. New Tables
    - `farsight_reminders`
      - `id` (uuid, primary key)
      - `user_id` (uuid, foreign key to auth.users)
      - `prediction_id` (uuid, foreign key to farsight_predictions)
      - `email` (text, user's email address)
      - `remind_at` (timestamptz, when to send the reminder)
      - `status` (text, 'pending', 'sent', or 'cancelled')
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)

  2. Security
    - Enable RLS on `farsight_reminders` table
    - Add policy for authenticated users to insert their own reminders
    - Add policy for authenticated users to read their own reminders
    - Add policy for authenticated users to update their own reminders

  3. Important Notes
    - Reminders are tied to predictions and users
    - Status tracks whether reminder is pending, sent, or cancelled
    - Indexes added for efficient querying by user, prediction, and scheduled time
    - Users can only manage their own reminders
*/

CREATE TABLE IF NOT EXISTS farsight_reminders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  prediction_id uuid NOT NULL REFERENCES farsight_predictions(id) ON DELETE CASCADE,
  email text NOT NULL,
  remind_at timestamptz NOT NULL,
  status text NOT NULL DEFAULT 'pending',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE farsight_reminders ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can insert own reminders"
  ON farsight_reminders
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can read own reminders"
  ON farsight_reminders
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can update own reminders"
  ON farsight_reminders
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE INDEX IF NOT EXISTS idx_farsight_reminders_user_id ON farsight_reminders(user_id);
CREATE INDEX IF NOT EXISTS idx_farsight_reminders_prediction_id ON farsight_reminders(prediction_id);
CREATE INDEX IF NOT EXISTS idx_farsight_reminders_status_remind_at ON farsight_reminders(status, remind_at);
