/*
  # Create credit_balance table

  1. New Tables
    - `credit_balance`
      - `user_id` (uuid, primary key, foreign key to auth.users)
      - `credits` (integer, number of credits remaining)
      - `tier` (text, subscription tier)
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)

  2. Security
    - Enable RLS on `credit_balance` table
    - Add policy for authenticated users to read their own balance
    - Add policy for authenticated users to insert their own balance
    - Add policy for authenticated users to update their own balance

  3. Important Notes
    - One balance record per user
    - Credits default to 0
    - Tier defaults to 'free'
    - Users can only manage their own balance
*/

CREATE TABLE IF NOT EXISTS credit_balance (
  user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  credits integer NOT NULL DEFAULT 0,
  tier text NOT NULL DEFAULT 'free',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE credit_balance ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can read own balance"
  ON credit_balance
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own balance"
  ON credit_balance
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own balance"
  ON credit_balance
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE INDEX IF NOT EXISTS idx_credit_balance_user_id ON credit_balance(user_id);
