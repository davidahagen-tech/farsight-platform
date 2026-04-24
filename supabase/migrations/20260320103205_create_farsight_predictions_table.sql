/*
  # Create farsight_predictions table

  1. New Tables
    - `farsight_predictions`
      - `id` (uuid, primary key)
      - `topic` (text, the predicted topic)
      - `category` (text, category of the prediction)
      - `predicted_viral_date` (timestamptz, when topic is predicted to go viral)
      - `confidence_score` (integer, confidence percentage 0-100)
      - `prediction_horizon_days` (integer, how many days ahead - 7, 14, or 30)
      - `emotional_trigger` (text, primary emotional trigger)
      - `rationale` (text, explanation for the prediction)
      - `signals` (jsonb, market signals and indicators)
      - `status` (text, 'active', 'completed', or 'archived')
      - `image_url` (text, optional image for the prediction)
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)

  2. Security
    - Enable RLS on `farsight_predictions` table
    - Add policy for all authenticated users to read active predictions
    - Only service role can insert/update predictions

  3. Important Notes
    - Predictions are forward-looking trend intelligence
    - Horizon days determine which tier can access (7=pro, 14=studio, 30=unlimited+/agency)
    - Confidence score helps users prioritize opportunities
*/

CREATE TABLE IF NOT EXISTS farsight_predictions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  topic text NOT NULL,
  category text NOT NULL,
  predicted_viral_date timestamptz NOT NULL,
  confidence_score integer NOT NULL DEFAULT 0,
  prediction_horizon_days integer NOT NULL DEFAULT 7,
  emotional_trigger text,
  rationale text,
  signals jsonb DEFAULT '{}'::jsonb,
  status text NOT NULL DEFAULT 'active',
  image_url text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE farsight_predictions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated users can read active predictions"
  ON farsight_predictions
  FOR SELECT
  TO authenticated
  USING (status = 'active');

CREATE INDEX IF NOT EXISTS idx_farsight_predictions_status ON farsight_predictions(status);
CREATE INDEX IF NOT EXISTS idx_farsight_predictions_horizon ON farsight_predictions(prediction_horizon_days);
CREATE INDEX IF NOT EXISTS idx_farsight_predictions_viral_date ON farsight_predictions(predicted_viral_date);
CREATE INDEX IF NOT EXISTS idx_farsight_predictions_confidence ON farsight_predictions(confidence_score);
