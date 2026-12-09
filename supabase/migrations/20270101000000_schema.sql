-- Tasks 2.1 to 2.16: schema, RLS, indexes, triggers and functions (source: .kiro/specs/personal-finance-dashboard/design.md)
-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Incomes table
CREATE TABLE incomes (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  type VARCHAR(20) NOT NULL CHECK (type IN ('SALARY', 'RENT')),
  amount DECIMAL(12, 2) NOT NULL CHECK (amount >= 0),
  date DATE NOT NULL,
  period VARCHAR(7) NOT NULL, -- YYYY-MM
  description TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- RLS Policies for incomes
ALTER TABLE incomes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own incomes"
  ON incomes FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own incomes"
  ON incomes FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own incomes"
  ON incomes FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own incomes"
  ON incomes FOR DELETE
  USING (auth.uid() = user_id);

-- Index for performance
CREATE INDEX idx_incomes_user_period ON incomes(user_id, period);

-- Fixed expenses table
CREATE TABLE fixed_expenses (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  category VARCHAR(50) NOT NULL CHECK (category IN ('INSURANCE', 'MORTGAGE', 'MUNICIPAL_TAX', 'PROPERTY_TAX')),
  amount DECIMAL(12, 2) NOT NULL CHECK (amount >= 0),
  payment_date DATE NOT NULL,
  period VARCHAR(7) NOT NULL, -- YYYY-MM
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- RLS Policies for fixed_expenses
ALTER TABLE fixed_expenses ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own fixed expenses"
  ON fixed_expenses FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own fixed expenses"
  ON fixed_expenses FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own fixed expenses"
  ON fixed_expenses FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own fixed expenses"
  ON fixed_expenses FOR DELETE
  USING (auth.uid() = user_id);

-- Index for performance
CREATE INDEX idx_fixed_expenses_user_period ON fixed_expenses(user_id, period);

-- Subscriptions table (no amount: amounts live in subscription_prices)
CREATE TABLE subscriptions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name VARCHAR(200) NOT NULL,
  frequency VARCHAR(20) NOT NULL CHECK (frequency IN ('MONTHLY', 'ANNUAL')),
  renewal_date DATE NOT NULL,
  start_period VARCHAR(7) NOT NULL CHECK (start_period ~ '^[0-9]{4}-(0[1-9]|1[0-2])$'), -- first period in which it is charged
  end_period VARCHAR(7) CHECK (end_period ~ '^[0-9]{4}-(0[1-9]|1[0-2])$'), -- last period in which it is charged; NULL = active
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE (id, user_id),
  CHECK (end_period IS NULL OR end_period >= start_period)
);

-- RLS Policies for subscriptions
ALTER TABLE subscriptions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own subscriptions"
  ON subscriptions FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own subscriptions"
  ON subscriptions FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own subscriptions"
  ON subscriptions FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own subscriptions"
  ON subscriptions FOR DELETE
  USING (auth.uid() = user_id);

-- Index for performance
CREATE INDEX idx_subscriptions_user_end ON subscriptions(user_id, end_period);

-- Subscription prices table (one price per effective-start period)
CREATE TABLE subscription_prices (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  subscription_id UUID NOT NULL,
  user_id UUID NOT NULL,
  effective_period VARCHAR(7) NOT NULL CHECK (effective_period ~ '^[0-9]{4}-(0[1-9]|1[0-2])$'),
  amount DECIMAL(12, 2) NOT NULL CHECK (amount >= 0),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE (subscription_id, effective_period),
  -- The composite key guarantees the price belongs to the same user as the subscription
  FOREIGN KEY (subscription_id, user_id) REFERENCES subscriptions (id, user_id) ON DELETE CASCADE
);

-- RLS Policies for subscription_prices
ALTER TABLE subscription_prices ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own subscription prices"
  ON subscription_prices FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own subscription prices"
  ON subscription_prices FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own subscription prices"
  ON subscription_prices FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own subscription prices"
  ON subscription_prices FOR DELETE
  USING (auth.uid() = user_id);

CREATE INDEX idx_subscription_prices_user ON subscription_prices(user_id);

-- Creates the subscription and its first price in a single transaction (runs with the user's permissions, RLS applies)
CREATE OR REPLACE FUNCTION create_subscription(
  p_name TEXT, p_frequency TEXT, p_renewal_date DATE, p_start_period TEXT, p_amount NUMERIC
) RETURNS UUID
LANGUAGE plpgsql
SET search_path = ''
AS $$
DECLARE
  v_id UUID;
BEGIN
  INSERT INTO public.subscriptions (user_id, name, frequency, renewal_date, start_period)
  VALUES (auth.uid(), p_name, p_frequency, p_renewal_date, p_start_period)
  RETURNING id INTO v_id;

  INSERT INTO public.subscription_prices (subscription_id, user_id, effective_period, amount)
  VALUES (v_id, auth.uid(), p_start_period, p_amount);

  RETURN v_id;
END;
$$;

REVOKE EXECUTE ON FUNCTION create_subscription(TEXT, TEXT, DATE, TEXT, NUMERIC) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION create_subscription(TEXT, TEXT, DATE, TEXT, NUMERIC) TO authenticated;

-- Budgets table
CREATE TABLE budgets (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  period VARCHAR(7) NOT NULL, -- YYYY-MM
  monthly_spending_budget DECIMAL(12, 2) NOT NULL CHECK (monthly_spending_budget >= 0),
  investment_allocation DECIMAL(12, 2) NOT NULL CHECK (investment_allocation >= 0),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE (user_id, period)
);

-- RLS Policies for budgets
ALTER TABLE budgets ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own budgets"
  ON budgets FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own budgets"
  ON budgets FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own budgets"
  ON budgets FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own budgets"
  ON budgets FOR DELETE
  USING (auth.uid() = user_id);

-- Index for performance
CREATE INDEX idx_budgets_user_period ON budgets(user_id, period);

-- Budget changes table (history, rows are only appended)
CREATE TABLE budget_changes (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  period VARCHAR(7) NOT NULL, -- YYYY-MM
  monthly_spending_budget DECIMAL(12, 2) NOT NULL,
  investment_allocation DECIMAL(12, 2) NOT NULL,
  changed_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

-- Read-only policy: rows are written by the trigger
ALTER TABLE budget_changes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own budget changes"
  ON budget_changes FOR SELECT
  USING (auth.uid() = user_id);

CREATE INDEX idx_budget_changes_user ON budget_changes(user_id, changed_at DESC);

CREATE OR REPLACE FUNCTION log_budget_change()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = ''
AS $$
BEGIN
    IF TG_OP = 'INSERT'
       OR NEW.monthly_spending_budget IS DISTINCT FROM OLD.monthly_spending_budget
       OR NEW.investment_allocation IS DISTINCT FROM OLD.investment_allocation THEN
        INSERT INTO public.budget_changes (user_id, period, monthly_spending_budget, investment_allocation)
        VALUES (NEW.user_id, NEW.period, NEW.monthly_spending_budget, NEW.investment_allocation);
    END IF;
    RETURN NEW;
END;
$$;

CREATE TRIGGER log_budgets_change AFTER INSERT OR UPDATE ON budgets
  FOR EACH ROW EXECUTE FUNCTION log_budget_change();

-- Trigger function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Apply trigger to all tables
CREATE TRIGGER update_incomes_updated_at BEFORE UPDATE ON incomes
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_fixed_expenses_updated_at BEFORE UPDATE ON fixed_expenses
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_subscriptions_updated_at BEFORE UPDATE ON subscriptions
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_budgets_updated_at BEFORE UPDATE ON budgets
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
