# Requirements Document

## Introduction

This document specifies the requirements for a personal finance management dashboard (Nexum). The system helps the user track income, fixed expenses, subscriptions, and allocations for monthly spending, investments, and the church tithe. The application is a web platform accessible from any device, initially designed for a single user with the possibility of supporting multiple users in the future.

The dashboard records financial data through manual entry, keeps historical records, and calculates key financial metrics, including the 10% tithe based on salary and thirteenth salary income.

There is no mandatory start date: the user begins entering data from whichever period they need (for example, December 2026), and can enter or query any period.

> **Language note:** the repository (specs, code, comments, tests) is written in English. The user interface copy stays in Spanish; where this document quotes UI text, it is given in Spanish between quotation marks.

## Glossary

**Nexum**: The personal finance management dashboard system being developed.

**User**: An authenticated individual who accesses the dashboard to manage their personal finances.

**Fixed Expense**: A recurring expense with a known amount and payment date that does not vary significantly from month to month (e.g. insurance, mortgage loan, municipal taxes).

**Subscription**: A recurring payment for a service that can be monthly or annual (e.g. streaming services, gym membership, language classes).

**Income**: Money received by the user, including salary, rent and thirteenth salary (aguinaldo) payments.

**Tithe**: A religious contribution equal to 10% of salary and thirteenth salary income, destined for the church.

**Investment Allocation**: A predetermined amount of money set aside each month for investments with Allaria.

**Monthly Spending Budget**: A predetermined amount of money assigned to variable expenses during the month.

**Financial Period**: A span of time (typically one month) for which financial information is tracked and displayed.

## Requirements

> **Note (2026-12-09):** PDF upload and extraction were removed: formats vary between documents and users, and uploading the file every month does not save work compared to typing the value. Acceptance criteria 2.3, 2.4, 3.3, 3.4 and the whole of Requirement 10 no longer exist. The remaining numbers are **not reassigned**, so as not to break references in the design, the tasks, and the code.

### Requirement 1: User Authentication

As a user, I need to access my financial dashboard securely so that my personal financial information remains protected.

#### Acceptance Criteria

1.1 THE Nexum SHALL provide a login interface that accepts email and password credentials.

1.2 WHEN a user submits valid credentials, THE Nexum SHALL grant access to the dashboard.

1.3 WHEN a user submits invalid credentials, THE Nexum SHALL deny access and display an error message.

1.4 THE Nexum SHALL maintain user sessions to avoid requiring repeated logins during active use.

1.5 THE Nexum SHALL provide a logout function that ends the user's session.

### Requirement 2: Income Management

As a user, I need to track my income sources so that I can understand my total monthly earnings.

#### Acceptance Criteria

2.1 THE Nexum SHALL allow users to record salary income entries with a date and an amount.

2.2 THE Nexum SHALL allow users to record rent income entries with a date and an amount.

2.5 THE Nexum SHALL allow users to edit income entries that have already been recorded.

2.6 THE Nexum SHALL display the total income for the current financial period.

2.7 THE Nexum SHALL keep a historical record of all income entries.

2.8 THE Nexum SHALL allow users to delete an income entry, after confirmation.

2.9 THE Nexum SHALL allow users to record thirteenth salary (aguinaldo) income entries with a date and an amount. They are optional and not monthly: each one counts only in the period of its date.

### Requirement 3: Fixed Expense Management

As a user, I need to track my fixed expenses so that I can account for recurring financial obligations.

#### Acceptance Criteria

3.1 THE Nexum SHALL allow users to record fixed expenses with a category, an amount, and a payment date.

3.2 THE Nexum SHALL support the following fixed expense categories: insurance, mortgage loan, municipal tax, and property tax.

3.5 THE Nexum SHALL allow users to edit fixed expense entries that have already been recorded.

3.6 THE Nexum SHALL display the total fixed expenses for the current financial period.

3.7 THE Nexum SHALL keep a historical record of all fixed expense entries.

3.8 THE Nexum SHALL allow users to delete a fixed expense entry, after confirmation.

### Requirement 4: Subscription Management

As a user, I need to track my active subscriptions so that I can manage recurring service payments.

#### Acceptance Criteria

4.1 THE Nexum SHALL allow users to record subscriptions with a name, an amount, a payment frequency (monthly or annual), and a renewal date.

4.2 THE Nexum SHALL display all active subscriptions with their respective payment schedules, indicating for the selected period the charge date that corresponds to it.

4.3 THE Nexum SHALL calculate the equivalent monthly cost for annual subscriptions.

4.4 THE Nexum SHALL display the total subscription cost for the current financial period.

4.5 THE Nexum SHALL allow users to mark subscriptions as active or inactive.

4.6 THE Nexum SHALL keep a historical record of all subscription entries.

4.7 WHEN a subscription's amount changes, THE Nexum SHALL keep the previous amounts and apply the new amount from the indicated period on, without modifying earlier periods.

4.8 WHEN a user marks a subscription as inactive, THE Nexum SHALL keep it in the periods in which it was active and exclude it from later periods.

4.9 THE Nexum SHALL NOT allow a subscription that is already deactivated to be deactivated again.

### Requirement 5: Tithe Calculation

As a user, I need the system to automatically calculate my tithe for the church so that I can fulfill my religious commitment accurately.

#### Acceptance Criteria

5.1 WHEN salary or thirteenth salary income is recorded, THE Nexum SHALL automatically calculate 10% of that amount as the tithe.

5.2 THE Nexum SHALL display the calculated tithe amount for the current financial period.

5.3 THE Nexum SHALL exclude rent income from tithe calculations.

5.4 THE Nexum SHALL allow users to view historical tithe amounts.

### Requirement 6: Budget Allocation Management

As a user, I need to define and track budget allocations so that I can plan my expenses and investments.

#### Acceptance Criteria

6.1 THE Nexum SHALL allow users to define a monthly spending budget amount.

6.2 THE Nexum SHALL allow users to define a monthly investment allocation amount.

6.3 THE Nexum SHALL display the defined budget allocations on the dashboard.

6.4 THE Nexum SHALL keep a historical record of changes to budget allocations.

### Requirement 7: Dashboard Overview

As a user, I need a consolidated view of my financial situation so that I can quickly understand my current financial status.

#### Acceptance Criteria

7.1 THE Nexum SHALL display the total income for the current financial period.

7.2 THE Nexum SHALL display the total fixed expenses for the current financial period.

7.3 THE Nexum SHALL display the total subscription cost for the current financial period.

7.4 THE Nexum SHALL display the calculated tithe amount for the current financial period.

7.5 THE Nexum SHALL display the defined monthly spending budget.

7.6 THE Nexum SHALL display the defined investment allocation amount.

7.7 THE Nexum SHALL calculate and display the remaining balance after all expenses, the tithe, and allocations.

### Requirement 8: Historical Data Access

As a user, I need to access historical financial data so that I can analyze past trends and financial decisions.

#### Acceptance Criteria

8.1 THE Nexum SHALL allow users to select different financial periods to view historical data.

8.2 THE Nexum SHALL display income, expenses, subscriptions, and allocations for the selected historical period.

8.3 THE Nexum SHALL provide navigation controls to move between different financial periods.

8.4 THE Nexum SHALL maintain data integrity across all historical periods.

### Requirement 9: Data Persistence

As a user, I need my financial data to be stored securely so that I do not lose my financial history.

#### Acceptance Criteria

9.1 THE Nexum SHALL store all financial data in a persistent database.

9.2 THE Nexum SHALL ensure data integrity during save operations.

9.3 WHEN a user logs in, THE Nexum SHALL retrieve and display their saved financial data.

9.4 THE Nexum SHALL prevent data loss during system updates or restarts.

### Requirement 11: Foundation for Multi-User Support

As the system owner, I need the architecture to support multiple users so that the system can grow beyond single-user use.

#### Acceptance Criteria

11.1 THE Nexum SHALL isolate data between different users.

11.2 THE Nexum SHALL ensure that each user can only access their own financial data.

11.3 THE Nexum SHALL support user registration for future expansion.

11.4 THE Nexum SHALL keep financial periods and histories separate for each user.
