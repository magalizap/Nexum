# Design Document

## Overview

Nexum is a web-based personal finance management dashboard built with Angular (frontend) and Supabase (a complete backend-as-a-service). The system lets users track income, fixed expenses, and subscriptions, and automatically calculates financial allocations, including the 10% tithe on salary and thirteenth salary.

### Key Design Decisions

1. **Supabase as Backend-as-a-Service**: Supabase provides integrated authentication, a PostgreSQL database, and automatically generated REST APIs. This significantly reduces the amount of infrastructure code needed.

2. **Supabase Authentication**: A native JWT-based authentication system that handles sessions, refresh tokens, and security automatically. Email/password is supported initially, with the ability to expand to OAuth in the future.

3. **Row Level Security (RLS)**: Row-level security policies in PostgreSQL guarantee automatic data isolation between users with no additional backend code.

4. **Supabase Client in Angular**: The frontend talks directly to Supabase for all CRUD operations, removing the need for an intermediate backend.

5. **Multi-tenant design from the start**: Supabase Auth handles the `user_id` on all tables automatically through `auth.uid()` in the RLS policies.

> **Language note:** the repository (specs, code, comments, tests) is written in English. User-facing UI copy stays in Spanish; where this document quotes UI text, it is given in Spanish between quotation marks.

## Architecture

### System Architecture Diagram

```mermaid
graph TB
    subgraph "Frontend - Angular"
        UI[UI Components]
        Services[Services]
        SupabaseClient[Supabase Client]
        Guards[Route Guards]
    end
    
    subgraph "Supabase Backend"
        Auth[Supabase Auth]
        Database[(PostgreSQL + RLS)]
    end
    
    UI --> Services
    Services --> SupabaseClient
    Services --> Guards
    
    SupabaseClient --> Auth
    SupabaseClient --> Database
    
```

### Application Layers

#### Frontend (Angular)

- **Presentation Layer**: Angular components for dashboard views, forms, and navigation
- **Service Layer**: 
  - `SupabaseService`: Wrapper around the Supabase client for database operations
  - `AuthService`: Authentication handling with Supabase Auth
- **State Management**: RxJS and Angular Services for state management
- **Guards**: Protection of routes that require authentication

#### Supabase Backend

- **Authentication**: Supabase Auth handles registration, login, sessions, and refresh tokens
- **Database**: PostgreSQL with Row Level Security (RLS) for data isolation

## Components and Interfaces

### Frontend Components

#### DashboardComponent
Main component that shows the consolidated financial summary.

**Responsibilities:**
- Show totals for income, expenses, and subscriptions
- Calculate and show the remaining balance
- Show the calculated tithe
- Allow navigation between financial periods

**Requirements Validation:** 7.1, 7.2, 7.3, 7.4, 7.5, 7.6, 7.7

#### IncomeComponent
Income management (salary, rent and thirteenth salary).

**Responsibilities:**
- Form for manual income entry
- Editing of already recorded income
- Deleting income with confirmation
- Display of the income history

**Requirements Validation:** 2.1, 2.2, 2.5, 2.6, 2.7, 2.8

#### FixedExpensesComponent
Fixed expense management.

**Responsibilities:**
- Form for recording fixed expenses (category, amount, and payment date)
- Deleting fixed expenses with confirmation
- Categorization of fixed expenses
- Display of the history

**Requirements Validation:** 3.1, 3.2, 3.5, 3.6, 3.7, 3.8

#### SubscriptionsComponent
Subscription management.

**Responsibilities:**
- Form for recording subscriptions (with a start period and a first amount)
- Form for recording a price change with the period from which it applies
- Monthly cost calculation for annual subscriptions
- Marking subscriptions as active/inactive
- Display of the payment schedule
- Display of each subscription's price history

**Requirements Validation:** 4.1, 4.2, 4.3, 4.4, 4.5, 4.6, 4.7, 4.8

#### BudgetAllocationComponent
Definition of budgets and allocations.

**Responsibilities:**
- Form for defining the monthly spending budget
- Form for defining the investment allocation
- Display of the change history

**Requirements Validation:** 6.1, 6.2, 6.3, 6.4

#### HistoricalViewComponent
Navigation and display of historical data.

**Responsibilities:**
- Financial period selector
- Navigation controls (previous/next month)
- Show the dashboard with the selected period's data

**Requirements Validation:** 8.1, 8.2, 8.3, 8.4

#### LoginComponent
User authentication.

**Responsibilities:**
- Login form with email and password
- Integration with Supabase Auth
- Handling of authentication errors
- Redirect to the dashboard after a successful login

**Requirements Validation:** 1.1, 1.2, 1.3

#### RegisterComponent
New user registration.

**Responsibilities:**
- Registration form with email, password, and password confirmation
- Integration with Supabase Auth (`signUp`)
- Notice that the email must be confirmed before logging in
- Handling of registration errors

**Requirements Validation:** 11.3

### Frontend Services

#### SupabaseService
Central service for interacting with Supabase.

**Methods:**
```typescript
interface SupabaseService {
  // Client initialization
  getClient(): SupabaseClient;
  
  // Generic CRUD operations
  query<T>(table: string): PostgrestQueryBuilder<T>;
  insert<T>(table: string, data: T): Promise<T>;
  update<T>(table: string, id: string, data: Partial<T>): Promise<T>;
  delete(table: string, id: string): Promise<void>;
}
```

#### AuthService
Authentication handling with Supabase.

**Methods:**
```typescript
interface AuthService {
  signUp(email: string, password: string): Promise<void>; // The session starts after the email is confirmed
  signIn(email: string, password: string): Promise<User>;
  signOut(): Promise<void>;
  getCurrentUser(): Observable<User | null>;
  getSession(): Promise<Session | null>;
  onAuthStateChange(): Observable<AuthChangeEvent>;
}
```

**Requirements Validation:** 1.1, 1.2, 1.3, 1.4, 1.5, 11.3

#### IncomeService
Business logic for income.

**Methods:**
```typescript
interface IncomeService {
  createIncome(income: IncomeDTO): Promise<Income>;
  deleteIncome(incomeId: string): Promise<void>;
  updateIncome(incomeId: string, income: IncomeDTO): Promise<Income>;
  getIncomesByPeriod(period: string): Promise<Income[]>;
  getTotalIncome(period: string): Promise<number>;
  calculateTithe(period: string): Promise<number>; // Computes 10% of salaries and thirteenth salary
}
```

**Requirements Validation:** 2.1, 2.2, 2.5, 2.6, 2.7, 5.1, 5.2, 5.3

#### FixedExpenseService
Business logic for fixed expenses.

**Methods:**
```typescript
interface FixedExpenseService {
  createFixedExpense(expense: FixedExpenseDTO): Promise<FixedExpense>;
  deleteFixedExpense(expenseId: string): Promise<void>;
  updateFixedExpense(expenseId: string, expense: FixedExpenseDTO): Promise<FixedExpense>;
  getFixedExpensesByPeriod(period: string): Promise<FixedExpense[]>;
  getTotalFixedExpenses(period: string): Promise<number>;
}
```

**Requirements Validation:** 3.1, 3.2, 3.5, 3.6, 3.7

#### SubscriptionService
Business logic for subscriptions. The amount does not live on the subscription: each price change is a new row in `subscription_prices`, and the cost of a period uses the price in force in that period (the latest one with `effective_period` less than or equal to it).

**Methods:**
```typescript
interface SubscriptionService {
  createSubscription(subscription: SubscriptionDTO): Promise<string>; // SQL function create_subscription: subscription + first price
  updateSubscription(subscriptionId: string, data: Partial<SubscriptionDetailsDTO>): Promise<Subscription>; // Name, frequency, renewal; does not touch prices
  getActiveSubscriptions(period: string): Promise<SubscriptionWithPrice[]>; // Active in that period, with its price in force
  setSubscriptionPrice(subscriptionId: string, effectivePeriod: string, amount: number): Promise<SubscriptionPrice>; // Upsert per (subscription, period)
  getPriceHistory(subscriptionId: string): Promise<SubscriptionPrice[]>;
  setSubscriptionActive(subscriptionId: string, active: boolean, lastPeriod?: string): Promise<Subscription>; // Sets or clears end_period
  calculateMonthlyEquivalent(amount: number, frequency: SubscriptionFrequency): number;
  getTotalSubscriptionCost(period: string): Promise<number>;
}
```

**Rules:**
- A subscription is active in a period `P` if `start_period <= P` and (`end_period` is null or `P <= end_period`).
- An increase recorded for March does not change January or February.
- Marking it inactive sets `end_period` to the last period that is charged; reactivating clears it, and the intermediate periods count as active again. For a real pause, create a new subscription.
- A subscription with an `end_period` cannot be deactivated again: the UI hides the action and the service rejects it (`end_period IS NULL` in the UPDATE).
- The charge date shown depends on the queried period: monthly ones charge on the same day each month (clamped to the last day if the month is shorter); annual ones show their next renewal starting from the queried period. `renewal_date` stores only the original date.
- If the amount changes to fix a data-entry mistake, the price of the same period is recorded again (upsert).

**Requirements Validation:** 4.1, 4.2, 4.3, 4.4, 4.5, 4.6, 4.7, 4.8

#### BudgetService
Management of budget allocations.

**Methods:**
```typescript
interface BudgetService {
  setBudgetAllocation(budget: BudgetDTO): Promise<Budget>;
  getBudgetByPeriod(period: string): Promise<Budget>;
  getBudgetHistory(): Promise<BudgetChange[]>; // Most recent first
}
```

**Requirements Validation:** 6.1, 6.2, 6.3, 6.4

#### DashboardService
Consolidated dashboard calculations.

**Methods:**
```typescript
interface DashboardService {
  getDashboardSummary(period: string): Promise<DashboardSummary>;
  calculateRemainingBalance(period: string): Promise<number>;
}

interface DashboardSummary {
  totalIncome: number;
  totalFixedExpenses: number;
  totalSubscriptions: number;
  tithe: number;
  monthlyBudget: number;
  investmentAllocation: number;
  remainingBalance: number;
}
```

**Requirements Validation:** 7.1, 7.2, 7.3, 7.4, 7.5, 7.6, 7.7

## Data Models

### User (Managed by Supabase Auth)
Supabase Auth automatically manages the `auth.users` table. We do not need to create a custom table.

**Relevant fields of auth.users:**
- `id` (UUID): Unique user identifier
- `email`: User email
- `encrypted_password`: Encrypted password
- `created_at`: Creation date
- `updated_at`: Update date

**Requirements Validation:** 1.1, 11.1, 11.2, 11.3

### Income
```typescript
enum IncomeType {
  SALARY = 'SALARY',
  RENT = 'RENT',
  THIRTEENTH_SALARY = 'THIRTEENTH_SALARY' // optional, not monthly
}

interface Income {
  id: string;
  user_id: string; // References auth.users(id)
  type: IncomeType;
  amount: number;
  date: Date;
  period: string; // Format: YYYY-MM
  description?: string;
  created_at: Date;
  updated_at: Date;
}
```

**Requirements Validation:** 2.1, 2.2, 2.7, 5.3

### FixedExpense
```typescript
enum FixedExpenseCategory {
  INSURANCE = 'INSURANCE',
  MORTGAGE = 'MORTGAGE',
  MUNICIPAL_TAX = 'MUNICIPAL_TAX',
  PROPERTY_TAX = 'PROPERTY_TAX'
}

interface FixedExpense {
  id: string;
  user_id: string;
  category: FixedExpenseCategory;
  amount: number;
  payment_date: Date;
  period: string; // Format: YYYY-MM
  created_at: Date;
  updated_at: Date;
}
```

**Requirements Validation:** 3.1, 3.2, 3.7

### Subscription
```typescript
enum SubscriptionFrequency {
  MONTHLY = 'MONTHLY',
  ANNUAL = 'ANNUAL'
}

interface Subscription {
  id: string;
  user_id: string;
  name: string;
  frequency: SubscriptionFrequency;
  renewal_date: Date;
  start_period: string; // YYYY-MM: first period in which it is charged
  end_period?: string | null; // YYYY-MM: last period in which it is charged; null = active
  created_at: Date;
  updated_at: Date;
}

// Amount in force from effective_period until the next change
interface SubscriptionPrice {
  id: string;
  subscription_id: string;
  user_id: string;
  effective_period: string; // YYYY-MM
  amount: number;
  created_at: Date;
}

interface SubscriptionWithPrice extends Subscription {
  amount: number; // Price in force in the queried period
}
```

**Requirements Validation:** 4.1, 4.5, 4.6, 4.7, 4.8

### Budget
```typescript
interface Budget {
  id: string;
  user_id: string;
  period: string; // Format: YYYY-MM
  monthly_spending_budget: number;
  investment_allocation: number;
  created_at: Date;
  updated_at: Date;
}
```

**Requirements Validation:** 6.1, 6.2, 6.4

### BudgetChange
Record of every value a period's budget has had. Read-only from the frontend.

```typescript
interface BudgetChange {
  id: string;
  user_id: string;
  period: string; // Format: YYYY-MM
  monthly_spending_budget: number;
  investment_allocation: number;
  changed_at: Date;
}
```

**Requirements Validation:** 6.4

## Database Schema (Supabase PostgreSQL)

### SQL Schema with Row Level Security

```sql
-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Incomes table
CREATE TABLE incomes (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  type VARCHAR(20) NOT NULL CHECK (type IN ('SALARY', 'RENT', 'THIRTEENTH_SALARY')),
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
```

**Requirements Validation:** 9.1, 9.2, 9.3, 9.4, 11.1, 11.2, 11.4

## Supabase Configuration

### Environment Variables

```env
# Supabase Configuration
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key

```

### Supabase Client Initialization (Angular)

```typescript
import { createClient, SupabaseClient } from '@supabase/supabase-js';

export class SupabaseService {
  private supabase: SupabaseClient;

  constructor() {
    this.supabase = createClient(
      environment.supabaseUrl,
      environment.supabaseAnonKey,
      {
        auth: {
          autoRefreshToken: true,
          persistSession: true,
          detectSessionInUrl: true
        }
      }
    );
  }

  get client(): SupabaseClient {
    return this.supabase;
  }
}
```

## API Integration Patterns

### Direct Supabase Client Usage (Preferred)

Most CRUD operations are performed directly from Angular using the Supabase client:

```typescript
// Example: Get the current month's income
async getIncomesByPeriod(period: string): Promise<Income[]> {
  const { data, error } = await this.supabase
    .from('incomes')
    .select('*')
    .eq('period', period)
    .order('date', { ascending: false });
  
  if (error) throw error;
  return data;
}

// Example: Create a new income
async createIncome(income: IncomeDTO): Promise<Income> {
  const { data, error } = await this.supabase
    .from('incomes')
    .insert([income])
    .select()
    .single();
  
  if (error) throw error;
  return data;
}


**Advantages of this architecture:**
- Less backend code (no Node.js/Express)
- Reduced latency (direct communication with Supabase)
- RLS guarantees automatic security
- Supabase handles optimizations and caching
- Scalable serverless infrastructure

**Requirements Validation:** 2.1, 2.2, 3.1, 4.1, 6.1, 6.2

### No start date (decided 2026-12-09)

There is no first period: the UI accepts any valid month (`YYYY-MM`) and the selector navigates freely backwards and forwards. This replaces the earlier rule of starting at `2027-01`. The initial period of each screen is the current month.

### Visual design (decided 2026-12-09)

Sidebar with profile and navigation, green palette (`#6b9a4f` and `#2a4a3c`) on a light background, rounded cards, and KPIs at the top. The dashboard adds two charts in plain SVG, with no library: income vs. expenses for the last 6 months and the distribution of the month's income. Expenses are income minus remaining balance. `DashboardService.getTrend(period, months)` provides the series. On narrow screens the sidebar moves to the top.

## Error Handling

### Frontend Error Handling

**Supabase Error Interceptor**: Wrapper to handle common Supabase errors:
- Authentication errors (401)
- Permission errors (403) 
- Network errors
- RLS policy violations

**Amount fields**: in es-AR format. They only accept digits, a thousands dot, and a decimal comma; other keys are blocked and pasted text is cleaned. They start empty (with a placeholder) and select all their content on focus. Each error has its own message: required, or greater than 0.

**Form Validation**: Client-side validation for:
- Required fields
- Amount format (positive numbers with 2 decimals)
- Valid dates
- Email format

**Requirements Validation:** 1.3

### Database Error Handling

**Automatic handling by Supabase:**
- Constraint violations
- Foreign key violations
- RLS policy denials

**Transaction Management**: Supabase handles transactions automatically in complex operations.

**Requirements Validation:** 9.2, 9.4

## Security

### Authentication & Authorization

**Supabase Auth Features:**
- Email/password authentication with email confirmation
- Automatic password hashing with bcrypt
- JWT tokens with configurable expiration
- Automatic refresh tokens
- Session management

**Requirements Validation:** 1.1, 1.2, 1.3, 1.4, 1.5

### Row Level Security (RLS)

All tables have RLS policies that guarantee:
- Users only see their own data
- No operation can access other users' data
- Filtering by `user_id` is automatic and cannot be bypassed

**Example policy:**
```sql
CREATE POLICY "Users can view their own incomes"
  ON incomes FOR SELECT
  USING (auth.uid() = user_id);
```

**Requirements Validation:** 11.1, 11.2

### Additional Security Measures

- **HTTPS**: Mandatory on Supabase (included in development)
- **CORS**: Automatic on the Supabase APIs
- **Rate Limiting**: Included in Supabase by default
- **SQL Injection Prevention**: Automatic query parameterization

## Testing Strategy

### Unit Testing

**Frontend (Vitest, the default runner of Angular 22)**:
- Components: Rendering logic and events
- Services: Data transformations and local calculations
- Guards: Route protection logic
- Target coverage: 80%

**Key tests**:
- Tithe calculation (10% of salary and thirteenth salary, excluding rent)
- Monthly cost calculation for annual subscriptions
- Price in force of a subscription per period (an increase does not alter earlier periods)
- Remaining balance calculation
- Period formatting (YYYY-MM)

**Requirements Validation:** 5.1, 5.3, 4.3, 4.7, 7.7

### Integration Testing

**Supabase Integration Tests:**
- RLS policy tests with different users
- CRUD operation tests with the Supabase client
- Authentication and session tests

**Mock Supabase Client:**
```typescript
class MockSupabaseClient {
  from(table: string) {
    return {
      select: jest.fn().mockReturnThis(),
      insert: jest.fn().mockReturnThis(),
      update: jest.fn().mockReturnThis(),
      delete: jest.fn().mockReturnThis(),
    };
  }
}
```

**Requirements Validation:** 2.1, 3.1, 4.1, 6.1

### End-to-End Testing (Cypress)

**Test Suites:**
- Registration and login flow
- Creating and viewing income
- Creating fixed expenses and subscriptions
- Navigating between historical periods
- Viewing the dashboard with all calculations

**Supabase Test Environment:**
- Supabase is faked entirely (see `cypress/support/fake-supabase.ts`); the tests never touch the real project
- Pre-created test users are not needed

**Requirements Validation:** 1.2, 7.1-7.7, 8.1-8.3

### Manual Testing

- Usability on different devices and browsers
- Validation of calculations with real data

### Deployment

### Supabase Project Setup

1. **Create a project in the Supabase Dashboard** (https://app.supabase.com)
2. **Configure authentication:**
   - Enable the email/password provider
   - Configure email templates (confirmation, reset password)
   - Configure redirect URLs for the frontend
3. **Run the SQL migrations** to create the tables and RLS policies

### Frontend Deployment

**Angular Build:**
```bash
ng build --configuration production
```

**Hosting Options (recommended in order of preference):**
1. **Vercel** - Chosen. Deployed by GitHub Actions on every merge to `main` (`.github/workflows/deploy.yml`); the Supabase config is injected at build time by `scripts/set-env.mjs`
2. **Netlify** - Simple configuration with continuous deployment
3. **Firebase Hosting** - Integration with other Google services
4. **GitHub Pages** - Free option for open source projects

**Environment Configuration:**
```typescript
export const environment = {
  production: true,
  supabaseUrl: 'https://your-project.supabase.co',
  supabaseAnonKey: 'your-anon-key'
};
```

### Supabase CLI Setup

```bash
# Install the Supabase CLI
npm install -g supabase

# Login
supabase login

# Link to the project
supabase link --project-ref your-project-ref

# Run migrations
supabase db push
```

### Database Management

**Migrations:**
- Use the Supabase CLI or Dashboard to run migrations
- SQL scripts versioned in the repository
- Schema changes tracked in version control

**Backups:**
- Supabase performs automatic backups
- Point-in-time recovery available on Pro plans
- Manual data export for additional backup

### Monitoring & Logging

**Supabase Dashboard:**
- API Analytics: Requests, latency, errors
- Database performance metrics
- Auth metrics: Logins, registrations

**Frontend Monitoring:**
- Error tracking with Sentry or similar
- Performance monitoring with Web Vitals
- User analytics with Google Analytics or Mixpanel

### Performance Optimization

**Database:**
- Indexes already configured on frequently used columns (user_id, period)
- Connection pooling handled by Supabase
- Read replicas available on Pro plans

**Frontend:**
- Lazy loading of Angular modules
- Virtualization of long lists
- Query caching with RxJS
- Service Worker for PWA (optional)

## Future Enhancements

Features not included in this initial version but considered in the architecture:

1. **Reports and charts**: Trend visualization with Chart.js or D3.js
2. **Alerts and reminders**: Using Supabase Realtime + push notifications
3. **Categorization of variable expenses**: Detailed tracking of the month's spending
4. **Bank integration**: Banking APIs or plaid.com
5. **Data export**: PDF/Excel of monthly reports
6. **Dashboard mobile app**: PWA or native app with Ionic
7. **Multi-currency**: Support for different currencies with automatic conversion
8. **Supabase Realtime**: Real-time synchronization between devices
9. **OAuth Providers**: Login with Google, Facebook, etc. (Supabase supports it natively)
10. **Database Functions**: Stored procedures in PostgreSQL for complex calculations
