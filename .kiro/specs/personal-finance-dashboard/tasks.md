# Implementation Plan: Personal Finance Dashboard (Nexum)

## Overview

This implementation plan details the tasks needed to build Nexum, a personal finance management dashboard based on Angular and Supabase. The project includes user authentication, income and expense management, automatic tithe calculation, and budget allocations. All data is entered manually (PDF upload was removed, see section 27).

> **Language note:** the repository (specs, code, comments, tests) is written in English. User-facing UI copy stays in Spanish.

**Technology Stack:**
- Frontend: Angular 
- Backend: Supabase (Auth, PostgreSQL)
- Language: TypeScript
- Testing: Vitest (Angular 22 default runner), Cypress

## Tasks

## 1. Project Setup and Initial Configuration

- [x] 1.1 Create the Angular project with the Angular CLI
  - _Requirements: All requirements need the base project_

- [x] 1.2 Configure the folder structure (components, services, models, guards)
  - _Requirements: All requirements need an organized structure_

- [x] 1.3 Install the necessary dependencies (@supabase/supabase-js, rxjs)
  - _Requirements: All requirements need the Supabase Client_

- [x] 1.4 Configure the environment files (environment.ts, environment.prod.ts)
  - _Requirements: 1.1, 1.2, 1.3, 1.4, 1.5_

- [x] 1.5 Create the project in the Supabase Dashboard
  - _Requirements: All requirements need a backend_

- [x] 1.6 Get the Supabase URL and Anon Key from the dashboard
  - _Requirements: All requirements need credentials_

## 2. Database Configuration in Supabase

- [x] 2.1 Create the incomes table with fields and constraints per the design
  - _Requirements: 2.1, 2.2, 2.6, 2.7, 5.3_

- [x] 2.2 Create RLS policies for the incomes table
  - _Requirements: 11.1, 11.2_

- [x] 2.3 Create an index on user_id and period in incomes
  - _Requirements: 2.6, 8.2_

- [x] 2.4 Create the fixed_expenses table with fields and constraints
  - _Requirements: 3.1, 3.2, 3.6, 3.7_

- [x] 2.5 Create RLS policies for the fixed_expenses table
  - _Requirements: 11.1, 11.2_

- [x] 2.6 Create an index on user_id and period in fixed_expenses
  - _Requirements: 3.6, 8.2_

- [x] 2.7 Create the subscriptions table (no amount; with start_period and end_period) and constraints
  - _Requirements: 4.1, 4.2, 4.5, 4.6, 4.8_

- [x] 2.8 Create RLS policies for the subscriptions table
  - _Requirements: 11.1, 11.2_

- [x] 2.9 Create an index on user_id and end_period in subscriptions
  - _Requirements: 4.2, 4.5_

- [x] 2.10 Create the budgets table with fields and constraints
  - _Requirements: 6.1, 6.2, 6.3, 6.4_

- [x] 2.11 Create RLS policies for the budgets table
  - _Requirements: 11.1, 11.2_

- [x] 2.12 Create an index on user_id and period in budgets
  - _Requirements: 6.3, 8.2_

- [x] 2.13 Create the function and triggers for automatic updated_at
  - _Requirements: 9.2_

- [x] 2.14 Create the budget_changes table with read-only RLS, an index, and a change-logging trigger
  - _Requirements: 6.4, 11.1, 11.2_

- [x] 2.15 Create the subscription_prices table with a composite key (subscription and user), RLS, and an index
  - _Requirements: 4.6, 4.7, 11.1, 11.2_

- [x] 2.16 Create the create_subscription function (subscription and first price in one transaction) with permissions only for authenticated users
  - _Requirements: 4.1, 4.7_


## 4. Core Angular Services

- [x] 4.1 Create SupabaseService with client initialization
  - _Requirements: All requirements need a Supabase connection_

- [x] 4.2 Implement generic CRUD methods in SupabaseService
  - _Requirements: 2.1, 2.2, 3.1, 4.1, 6.1, 6.2_

- [x] 4.3 Create AuthService with Supabase Auth integration
  - _Requirements: 1.1, 1.2, 1.3, 1.4, 1.5_

- [x] 4.4 Implement the signIn method in AuthService
  - _Requirements: 1.2_

- [x] 4.5 Implement the signOut method in AuthService
  - _Requirements: 1.5_

- [x] 4.6 Implement getCurrentUser and session management
  - _Requirements: 1.4_

- [x] 4.7 Create AuthGuard for route protection
  - _Requirements: 1.1, 1.4_

- [x] 4.8 Implement the signUp method in AuthService
  - _Requirements: 11.3_


## 6. TypeScript Models and Interfaces

- [x] 6.1 Create interfaces for Income, IncomeType, IncomeDTO
  - _Requirements: 2.1, 2.2, 2.7_

- [x] 6.2 Create interfaces for FixedExpense, FixedExpenseCategory, FixedExpenseDTO
  - _Requirements: 3.1, 3.2, 3.7_

- [x] 6.3 Create interfaces for Subscription, SubscriptionPrice, SubscriptionWithPrice, SubscriptionFrequency, SubscriptionDTO
  - _Requirements: 4.1, 4.5, 4.6, 4.7_

- [x] 6.4 Create interfaces for Budget, BudgetDTO, BudgetChange
  - _Requirements: 6.1, 6.2, 6.4_

- [x] 6.5 Create interfaces for DashboardSummary
  - _Requirements: 7.1, 7.2, 7.3, 7.4, 7.5, 7.6, 7.7_

## 7. Authentication Components

- [x] 7.1 Create LoginComponent with a reactive form
  - _Requirements: 1.1_

- [x] 7.2 Implement form validation (email and password required)
  - _Requirements: 1.1_

- [x] 7.3 Implement the login method with AuthService
  - _Requirements: 1.2_

- [x] 7.4 Implement authentication error handling
  - _Requirements: 1.3_

- [x] 7.5 Implement redirect to the dashboard after a successful login
  - _Requirements: 1.2_

- [x] 7.6 Create the logout interface in the header/navbar
  - _Requirements: 1.5_

- [x] 7.7 Create RegisterComponent with a reactive form (email, password, confirmation)
  - _Requirements: 11.3_

- [x] 7.8 Implement registration with AuthService, an email confirmation notice, and error handling
  - _Requirements: 11.3_

## 8. Income Service

- [x] 8.1 Create IncomeService
  - _Requirements: 2.1, 2.2, 2.5, 2.6, 2.7_

- [x] 8.2 Implement createIncome with automatic period calculation
  - _Requirements: 2.1, 2.2_

- [x] 8.3 Implement updateIncome
  - _Requirements: 2.5_

- [x] 8.4 Implement getIncomesByPeriod
  - _Requirements: 2.6, 2.7_

- [x] 8.5 Implement getTotalIncome
  - _Requirements: 2.6_

- [x] 8.6 Implement calculateTithe (10% of salaries and thirteenth salary)
  - _Requirements: 5.1, 5.2, 5.3_

## 9. Income Management Component

- [x] 9.1 Create IncomeComponent
  - _Requirements: 2.1, 2.2, 2.5, 2.6, 2.7_

- [x] 9.2 Create the form for manual income entry
  - _Requirements: 2.1, 2.2_

- [x] 9.3 Implement the income type selector (SALARY/RENT/THIRTEENTH_SALARY)
  - _Requirements: 2.1, 2.2_

- [x] 9.4 Implement form validation (amount > 0, date required)
  - _Requirements: 2.1, 2.2_

- [x] 9.7 Implement editing of already recorded income
  - _Requirements: 2.5_

- [x] 9.9 Create a table/list to display the income history
  - _Requirements: 2.7_

- [x] 9.10 Implement a period filter in the history
  - _Requirements: 2.7_

## 10. Fixed Expense Service

- [x] 10.1 Create FixedExpenseService
  - _Requirements: 3.1, 3.2, 3.5, 3.6, 3.7_

- [x] 10.2 Implement createFixedExpense
  - _Requirements: 3.1_

- [x] 10.3 Implement updateFixedExpense
  - _Requirements: 3.5_

- [x] 10.4 Implement getFixedExpensesByPeriod
  - _Requirements: 3.6, 3.7_

- [x] 10.5 Implement getTotalFixedExpenses
  - _Requirements: 3.6_

## 11. Fixed Expense Management Component

- [x] 11.1 Create FixedExpensesComponent
  - _Requirements: 3.1, 3.2, 3.5, 3.6, 3.7_

- [x] 11.2 Create the form for recording fixed expenses
  - _Requirements: 3.1_

- [x] 11.3 Implement the category selector (INSURANCE, MORTGAGE, MUNICIPAL_TAX, PROPERTY_TAX)
  - _Requirements: 3.2_

- [x] 11.4 Implement form validation
  - _Requirements: 3.1_

- [x] 11.6 Implement editing of already recorded fixed expenses
  - _Requirements: 3.5_

- [x] 11.7 Create a table/list to display the fixed expense history
  - _Requirements: 3.7_

- [x] 11.8 Implement a period filter in the history
  - _Requirements: 3.7_

## 12. Subscription Service

- [x] 12.1 Create SubscriptionService
  - _Requirements: 4.1, 4.2, 4.3, 4.4, 4.5, 4.6_

- [x] 12.2 Implement createSubscription (calls create_subscription)
  - _Requirements: 4.1_

- [x] 12.3 Implement updateSubscription (general data; does not modify prices)
  - _Requirements: 4.1_

- [x] 12.4 Implement getActiveSubscriptions(period) with the price in force in that period
  - _Requirements: 4.2, 4.5_

- [x] 12.5 Implement calculateMonthlyEquivalent (annual / 12)
  - _Requirements: 4.3_

- [x] 12.6 Implement getTotalSubscriptionCost for a period (uses the price in force in that period)
  - _Requirements: 4.4, 4.7_

- [x] 12.7 Implement setSubscriptionPrice (upsert per subscription and effective period)
  - _Requirements: 4.7_

- [x] 12.8 Implement getPriceHistory
  - _Requirements: 4.6, 4.7_

- [x] 12.9 Implement setSubscriptionActive (sets or clears end_period)
  - _Requirements: 4.5, 4.8_

## 13. Subscription Management Component

- [x] 13.1 Create SubscriptionsComponent
  - _Requirements: 4.1, 4.2, 4.3, 4.4, 4.5, 4.6_

- [x] 13.2 Create the form for recording subscriptions
  - _Requirements: 4.1_

- [x] 13.3 Implement the frequency selector (MONTHLY/ANNUAL)
  - _Requirements: 4.1_

- [x] 13.4 Implement form validation
  - _Requirements: 4.1_

- [x] 13.5 Create a table with all subscriptions and their payment schedule
  - _Requirements: 4.2_

- [x] 13.6 Show the equivalent monthly cost for annual subscriptions
  - _Requirements: 4.3_

- [x] 13.7 Implement a toggle to activate/deactivate subscriptions (keeps the periods already charged)
  - _Requirements: 4.5_

- [x] 13.8 Create a view of the subscription history and of prices per period
  - _Requirements: 4.6, 4.7_

- [x] 13.9 Create a form to record a price change with the period from which it applies
  - _Requirements: 4.7_

## 14. Budget Service

- [x] 14.1 Create BudgetService
  - _Requirements: 6.1, 6.2, 6.3, 6.4_

- [x] 14.2 Implement setBudgetAllocation (upsert per period)
  - _Requirements: 6.1, 6.2_

- [x] 14.3 Implement getBudgetByPeriod
  - _Requirements: 6.3_

- [x] 14.4 Implement getBudgetHistory (reads from budget_changes)
  - _Requirements: 6.4_

## 15. Budget Allocation Component

- [x] 15.1 Create BudgetAllocationComponent
  - _Requirements: 6.1, 6.2, 6.3, 6.4_

- [x] 15.2 Create the form to define the monthly spending budget
  - _Requirements: 6.1_

- [x] 15.3 Create the form to define the monthly investment allocation
  - _Requirements: 6.2_

- [x] 15.4 Implement form validation (amounts > 0)
  - _Requirements: 6.1, 6.2_

- [x] 15.5 Show the current allocations on the dashboard
  - _Requirements: 6.3_

- [x] 15.6 Create a view of the budget change history
  - _Requirements: 6.4_

## 16. Dashboard Service

- [x] 16.1 Create DashboardService
  - _Requirements: 7.1, 7.2, 7.3, 7.4, 7.5, 7.6, 7.7_

- [x] 16.2 Implement getDashboardSummary, which consolidates all the data
  - _Requirements: 7.1, 7.2, 7.3, 7.4, 7.5, 7.6, 7.7_

- [x] 16.3 Implement calculateRemainingBalance (income - expenses - tithe - allocations)
  - _Requirements: 7.7_

## 17. Main Dashboard Component

- [x] 17.1 Create DashboardComponent
  - _Requirements: 7.1, 7.2, 7.3, 7.4, 7.5, 7.6, 7.7_

- [x] 17.2 Implement cards to show total income
  - _Requirements: 7.1_

- [x] 17.3 Implement a card for total fixed expenses
  - _Requirements: 7.2_

- [x] 17.4 Implement a card for total subscriptions
  - _Requirements: 7.3_

- [x] 17.5 Implement a card for the calculated tithe
  - _Requirements: 7.4_

- [x] 17.6 Implement a card for the monthly spending budget
  - _Requirements: 7.5_

- [x] 17.7 Implement a card for the investment allocation
  - _Requirements: 7.6_

- [x] 17.8 Implement the calculation and display of the remaining balance
  - _Requirements: 7.7_

- [x] 17.9 Implement the financial period selector (month/year)
  - _Requirements: 8.1_

## 18. Historical View Component

- [x] 18.1 Create HistoricalViewComponent
  - _Requirements: 8.1, 8.2, 8.3, 8.4_

- [x] 18.2 Implement the period selector with a dropdown or date picker
  - _Requirements: 8.1_

- [x] 18.3 Implement navigation buttons (previous/next month)
  - _Requirements: 8.3_

- [x] 18.4 Load and show the dashboard with the selected period's data
  - _Requirements: 8.2_

- [x] 18.5 Verify the integrity of historical data
  - _Requirements: 8.4_

## 19. Routing and Navigation

- [x] 19.1 Configure the application routes (login, register, dashboard, income, expenses, subscriptions, budget, history)
  - _Requirements: Navigation between modules_

- [x] 19.2 Apply AuthGuard to protected routes
  - _Requirements: 1.4_

- [x] 19.3 Create a side or top navigation/menu component
  - _Requirements: Navigation between modules_

- [x] 19.4 Implement redirect to login when there is no session
  - _Requirements: 1.3, 1.4_


## 21. Styles and UX

- [x] 21.1 Configure the styling framework (Angular Material, PrimeNG, or Tailwind CSS)
  - _Requirements: Consistent UI_

- [x] 21.2 Create a custom theme with brand colors
  - _Requirements: Attractive UI_

- [x] 21.3 Implement a responsive design for mobile devices
  - _Requirements: Access from any device_

- [x] 21.4 Create a loading/spinner component for asynchronous operations
  - _Requirements: Smooth UX_

- [x] 21.5 Implement toast notifications for action feedback
  - _Requirements: 1.3_

- [x] 21.6 Design iconography for income types and expense categories
  - _Requirements: Intuitive UI_

## 22. Validation and Error Handling

- [x] 22.1 Implement an HTTP interceptor for global Supabase errors
  - _Requirements: 1.3_

- [x] 22.2 Create a notification service to show errors to the user
  - _Requirements: 1.3_

- [x] 22.3 Implement form validations in all components
  - _Requirements: 2.1, 3.1, 4.1, 6.1_

- [x] 22.4 Implement specific handling of RLS errors
  - _Requirements: 11.1, 11.2_

## 23. Testing

- [x] 23.1 Create unit tests for SupabaseService
  - _Requirements: Code quality_

- [x] 23.2 Create unit tests for AuthService
  - _Requirements: 1.1, 1.2, 1.3, 1.4, 1.5_

- [x] 23.3 Create unit tests for IncomeService (especially calculateTithe)
  - _Requirements: 5.1, 5.3_

- [x] 23.4 Create unit tests for SubscriptionService (especially calculateMonthlyEquivalent)
  - _Requirements: 4.3_

- [x] 23.5 Create unit tests for DashboardService (balance calculation)
  - _Requirements: 7.7_

- [x] 23.6 Create component tests for LoginComponent
  - _Requirements: 1.1, 1.2, 1.3_

- [x] 23.7 Create component tests for DashboardComponent
  - _Requirements: 7.1, 7.2, 7.3, 7.4, 7.5, 7.6, 7.7_

- [x] 23.8 Create E2E tests with Cypress for the login and dashboard flow (optional)
  - _Requirements: 1.2, 7.1-7.7_

- [x] 23.9 Create E2E tests for the income creation flow (optional)
  - _Requirements: 2.1, 2.2_

- [x] 23.11 Create SubscriptionService tests: an increase from March does not change January or February, and an inactive subscription does not count after its end_period
  - _Requirements: 4.7, 4.8_

## 24. Authentication Configuration in Supabase

- [x] 24.1 Enable the email/password provider in the Supabase Dashboard
  - _Requirements: 1.1, 1.2_

- [ ] 24.2 Configure email templates (confirmation, reset password)
  - _Requirements: 11.3_

- [ ] 24.3 Configure redirect URLs for the frontend
  - _Requirements: 1.2_

- [ ] 24.4 Configure JWT token expiration
  - _Requirements: 1.4_

## 25. Deployment

- [ ] 25.1 Configure environment.prod.ts with production credentials
  - _Requirements: Deployment_

- [x] 25.2 Angular production build
  - _Requirements: Deployment_

- [ ] 25.3 Deploy the frontend to Vercel/Netlify
  - _Requirements: Deployment_

- [ ] 25.4 Configure a custom domain (optional)
  - _Requirements: Deployment_

- [ ] 25.5 Verify CORS in Supabase for the production domain
  - _Requirements: Deployment_

- [ ] 25.6 Configure environment variables on the hosting platform
  - _Requirements: Deployment_

## 26. Documentation

- [x] 26.1 Create README.md with setup instructions
  - _Requirements: Maintainability_

- [x] 26.2 Document the database structure
  - _Requirements: Maintainability_

- [x] 26.3 Document the required environment variables
  - _Requirements: Maintainability_

- [x] 26.4 Create a basic user guide
  - _Requirements: Usability_

## 27. Removal of the PDF Feature

Decided on 2026-12-09: PDF formats vary between documents and users, and uploading the file every month does not save work compared to typing the value. Acceptance criteria 2.3, 2.4, 3.3, 3.4 and Requirement 10 are removed, along with the tasks in sections 3, 5 and 20 (plus 6.6, 8.7, 9.5, 9.6, 9.8, 10.6, 11.5, 22.5 and 23.10). The remaining numbers are not reassigned.

- [x] 27.1 Remove from the code the Storage service, PDF extraction, the extracted-data models, and the PDF fields on income and fixed expenses
  - _Requirements: 2.5, 3.5_

- [x] 27.2 Remove the `extract-pdf-data` Edge Function from the repository and from Supabase, along with its `ALLOWED_ORIGIN` secret
  - _Requirements: 11.2_

- [x] 27.3 Create a migration that drops the `pdf_path` columns, the Storage policies, and the `pdfs` bucket, and apply it
  - _Requirements: 2.1, 3.1, 11.2_

- [x] 27.4 Update the README, `.gitignore`, and tests so no PDF references remain
  - _Requirements: Maintainability_

## 28. Corrections After Manual Testing (2026-12-09)

Defects found while testing the flow. Each one is covered by a test (unit or E2E) that fails before the fix.

- [x] 28.1 Delete income and fixed expenses, with confirmation (`deleteIncome`, `deleteFixedExpense`)
  - _Requirements: 2.8, 3.8_

- [x] 28.2 Amount fields start empty with a placeholder and select their content on focus
  - _Requirements: 2.1, 3.1, 4.1, 6.1_

- [x] 28.3 Amount fields only accept digits, dot, and comma, and show specific error messages (required / greater than 0)
  - _Requirements: 2.1, 3.1, 4.1, 6.1_

- [x] 28.4 Fixed expenses without a name: form and model with category, amount, and payment date; migration that drops `name`
  - _Requirements: 3.1_

- [x] 28.5 Do not allow deactivating a subscription that is already deactivated (UI and service)
  - _Requirements: 4.8, 4.9_

- [x] 28.6 Show in Subscriptions the charge date of the selected period, not the original renewal date
  - _Requirements: 4.2_

- [x] 28.7 UI: spacing between headings and inputs, centered values in the cards, and the "Ver todo el historial" checkbox with a tightened click area
  - _Requirements: Intuitive UI_

- [x] 28.8 Cypress E2E tests (faked Supabase) for each defect above and for the login and income flows
  - _Requirements: 1.2, 2.1, 2.8, 3.8, 4.2, 4.9_

## 29. Repository Language, README, and Version Control (2026-12-09)

Decided on 2026-12-09: the repository is written in English (specs, README, code comments, test descriptions, internal error messages); the user interface copy stays in Spanish, and amounts keep the es-AR / ARS format. Version control follows git flow with plain git commands (see `CONTRIBUTING.md`).

- [x] 29.1 Translate specs, README, comments, test descriptions, and internal messages to English
  - _Requirements: Maintainability_

- [x] 29.2 Rewrite the README with a visual layout (badges, icons, architecture diagram)
  - _Requirements: Maintainability_

- [x] 29.3 Adopt git flow (`main`, `develop`, `feature/*`, `release/*`, `hotfix/*`), document it in `CONTRIBUTING.md`, and make the initial commits on `develop`
  - _Requirements: Maintainability_

## 30. Thirteenth Salary (Aguinaldo) Income Type (2026-12-16)

- [x] 30.1 Add the optional THIRTEENTH_SALARY income type (migration, form, label, icon), counted for the tithe
  - _Requirements: 2.9, 5.1, 5.3_

## Checkpoint: Complete Integration

After completing tasks 1-19, verify:
- Login works correctly
- The dashboard shows consolidated data
- Creating income, expenses, subscriptions, and budgets works
- Historical navigation works
- Calculations (tithe, totals, balance) are correct

## Checkpoint: Final

After completing all tasks:
- Run exhaustive tests with real data
- Verify the responsive design on mobile devices
- Verify security (RLS, auth)
- Run performance tests
- Complete documentation

## Notes

**Optional tasks marked with ***: These tasks improve quality but are not critical for the MVP.

**Checkpoints**: There are 2 integration checkpoints to validate progress:
1. After tasks 1-19: Basic functionality complete
2. Final: Complete system ready for production

**Development priority**:
1. Authentication and security (tasks 1-7, 24)
2. Database and models (tasks 2, 6)
3. Core functionality (tasks 8-18)
4. UX and polish (tasks 21-22)
5. Testing and deployment (tasks 23, 25-26)

## Task Dependency Graph

```json
{
  "waves": [
    {
      "id": 0,
      "tasks": [
        "1.1",
        "1.2",
        "1.3",
        "1.4",
        "1.5",
        "1.6"
      ]
    },
    {
      "id": 1,
      "tasks": [
        "2.1",
        "2.2",
        "2.3",
        "2.4",
        "2.5",
        "2.6",
        "2.7",
        "2.8",
        "2.9",
        "2.10",
        "2.11",
        "2.12",
        "2.13",
        "2.14",
        "2.15",
        "2.16"
      ]
    },
    {
      "id": 2,
      "tasks": [
        "4.1",
        "4.2",
        "6.1",
        "6.2",
        "6.3",
        "6.4",
        "6.5"
      ]
    },
    {
      "id": 3,
      "tasks": [
        "4.3",
        "4.4",
        "4.5",
        "4.6",
        "4.7",
        "4.8"
      ]
    },
    {
      "id": 4,
      "tasks": [
        "7.1",
        "7.2",
        "7.3",
        "7.4",
        "7.5",
        "7.6",
        "7.7",
        "7.8",
        "24.1",
        "24.2",
        "24.3",
        "24.4"
      ]
    },
    {
      "id": 5,
      "tasks": [
        "8.1",
        "8.2",
        "8.3",
        "8.4",
        "8.5",
        "8.6",
        "10.1",
        "10.2",
        "10.3",
        "10.4",
        "10.5",
        "12.1",
        "12.2",
        "12.3",
        "12.4",
        "12.5",
        "12.6",
        "12.7",
        "12.8",
        "12.9",
        "14.1",
        "14.2",
        "14.3",
        "14.4"
      ]
    },
    {
      "id": 6,
      "tasks": [
        "9.1",
        "9.2",
        "9.3",
        "9.4",
        "9.7",
        "9.9",
        "9.10",
        "11.1",
        "11.2",
        "11.3",
        "11.4",
        "11.6",
        "11.7",
        "11.8",
        "13.1",
        "13.2",
        "13.3",
        "13.4",
        "13.5",
        "13.6",
        "13.7",
        "13.8",
        "13.9",
        "15.1",
        "15.2",
        "15.3",
        "15.4",
        "15.5",
        "15.6"
      ]
    },
    {
      "id": 7,
      "tasks": [
        "16.1",
        "16.2",
        "16.3"
      ]
    },
    {
      "id": 8,
      "tasks": [
        "17.1",
        "17.2",
        "17.3",
        "17.4",
        "17.5",
        "17.6",
        "17.7",
        "17.8",
        "17.9",
        "18.1",
        "18.2",
        "18.3",
        "18.4",
        "18.5"
      ]
    },
    {
      "id": 9,
      "tasks": [
        "19.1",
        "19.2",
        "19.3",
        "19.4"
      ]
    },
    {
      "id": 10,
      "tasks": [
        "21.1",
        "21.2",
        "21.3",
        "21.4",
        "21.5",
        "21.6"
      ]
    },
    {
      "id": 11,
      "tasks": [
        "22.1",
        "22.2",
        "22.3",
        "22.4"
      ]
    },
    {
      "id": 12,
      "tasks": [
        "23.1",
        "23.2",
        "23.3",
        "23.4",
        "23.5",
        "23.6",
        "23.7",
        "23.8",
        "23.9",
        "23.11"
      ]
    },
    {
      "id": 13,
      "tasks": [
        "25.1",
        "25.2",
        "25.3",
        "25.4",
        "25.5",
        "25.6"
      ]
    },
    {
      "id": 14,
      "tasks": [
        "26.1",
        "26.2",
        "26.3",
        "26.4"
      ]
    },
    {
      "id": 15,
      "tasks": [
        "27.1",
        "27.2",
        "27.3",
        "27.4"
      ]
    },
    {
      "id": 16,
      "tasks": [
        "29.1",
        "29.2",
        "29.3"
      ]
    }
  ]
}
```
