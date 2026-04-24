/*
  # Create user_subscriptions table

  1. New Tables
    - `user_subscriptions`
      - `id` (uuid, primary key) - Unique identifier for the subscription record
      - `user_id` (uuid, nullable) - Foreign key to auth.users table
      - `stripe_customer_id` (text) - Stripe customer ID
      - `stripe_subscription_id` (text) - Stripe subscription ID
      - `stripe_price_id` (text) - Stripe price ID for the plan
      - `plan_tier` (text) - Plan tier (e.g., 'free', 'starter', 'pro', 'agency')
      - `status` (text) - Subscription status (active, canceled, past_due, etc.)
      - `current_period_start` (timestamptz) - Start of current billing period
      - `current_period_end` (timestamptz) - End of current billing period
      - `cancel_at_period_end` (boolean) - Whether subscription cancels at period end
      - `customer_email` (text, nullable) - Customer email from Stripe
      - `created_at` (timestamptz) - When the subscription was created
      - `updated_at` (timestamptz) - When the subscription was last updated

  2. Security
    - Enable RLS on `user_subscriptions` table
    - Add policy for authenticated users to read their own subscription data
    - Add policy for service role to manage all subscriptions (for webhooks)

  3. Indexes
    - Index on user_id for fast user lookups
    - Index on stripe_customer_id for webhook processing
    - Index on stripe_subscription_id for webhook processing
*/

CREATE TABLE IF NOT EXISTS user_subscriptions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  stripe_customer_id text NOT NULL,
  stripe_subscription_id text UNIQUE NOT NULL,
  stripe_price_id text NOT NULL,
  plan_tier text NOT NULL DEFAULT 'free',
  status text NOT NULL DEFAULT 'active',
  current_period_start timestamptz,
  current_period_end timestamptz,
  cancel_at_period_end boolean DEFAULT false,
  customer_email text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE user_subscriptions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own subscriptions"
  ON user_subscriptions
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Service role can manage all subscriptions"
  ON user_subscriptions
  FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);

CREATE INDEX IF NOT EXISTS idx_user_subscriptions_user_id ON user_subscriptions(user_id);
CREATE INDEX IF NOT EXISTS idx_user_subscriptions_stripe_customer_id ON user_subscriptions(stripe_customer_id);
CREATE INDEX IF NOT EXISTS idx_user_subscriptions_stripe_subscription_id ON user_subscriptions(stripe_subscription_id);
