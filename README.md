<div align="center">

# 🌿 Nexum

**Personal finance dashboard — know where your money goes, month by month.**

![Angular](https://img.shields.io/badge/Angular-22-DD0031?logo=angular&logoColor=white) ![TypeScript](https://img.shields.io/badge/TypeScript-6-3178C6?logo=typescript&logoColor=white) ![Supabase](https://img.shields.io/badge/Supabase-Auth%20%2B%20Postgres-3ECF8E?logo=supabase&logoColor=white) ![Vitest](https://img.shields.io/badge/Vitest-unit%20tests-6E9F18?logo=vitest&logoColor=white) ![Cypress](https://img.shields.io/badge/Cypress-E2E-17202C?logo=cypress&logoColor=white) ![Spec driven](https://img.shields.io/badge/SDD-specs%20first-6b9a4f)

[✨ Features](#-features) · [🏗️ Architecture](#️-architecture) · [🚀 Getting started](#-getting-started) · [🗄️ Database](#️-database) · [🧪 Testing](#-testing) · [🌿 Workflow](#-workflow)

</div>

---

## ✨ Features

|Feature | What it does |
|---|---|
| **Authentication** | Email + password sign-up (with email confirmation), login, logout and persistent sessions. |
| **Income** | Salary, rent and aguinaldo (optional, not monthly) entries with date and amount; edit, delete (with confirmation) and full history. |
| **Fixed expenses** | Insurance, mortgage, municipal tax and property tax, each with category, amount and payment date. |
| **Subscriptions** | Monthly or annual; a price increase applies from its month on and earlier months keep their amount. Deactivating keeps the months already charged. |
| **Tithe** | Automatically 10 % of salary and aguinaldo income; rent is excluded. |
| **Budget** | Monthly spending budget and investment allocation per period, with a change history. |
| **Dashboard** | Totals, tithe and remaining balance for any month, plus an income-vs-expenses trend and a breakdown chart. |
| **History** | Navigate to any period with no start date: load data from whichever month you need. |


## 🧱 Tech stack

| Layer | Technology |
|---|---|
| 🖥️ Frontend | Angular 22 (standalone components, signals, OnPush), TypeScript, plain CSS |
| ☁️ Backend | Supabase: Auth + PostgreSQL with Row Level Security |
| 🧪 Tests | Vitest (unit), Cypress (E2E with a faked Supabase) |
| 📐 Method | Spec-Driven Development: the specs are the source of truth |

## 🏗️ Architecture

```mermaid
graph LR
    subgraph Browser["🖥️ Angular app"]
        UI["Components"] --> Svc["Services"]
        Guard["Auth guard"] --> UI
        Svc --> Client["supabase-js client"]
    end
    subgraph Supabase["☁️ Supabase"]
        Auth["🔐 Auth (JWT)"]
        DB[("🗄️ PostgreSQL + RLS")]
    end
    Client --> Auth
    Client --> DB
```

There is no custom backend: the app talks to Supabase directly, and **RLS policies** guarantee that each user only sees and modifies their own rows.

## 🚀 Getting started

1. 📦 `npm install`
2. 🔑 Create a project in [Supabase](https://app.supabase.com) and copy the **URL** and the **anon key** (Settings → API) into `src/environments/environment.development.ts` (and into `environment.ts` for production).
3. 🗄️ Apply the schema: `supabase link --project-ref <ref>` and `supabase db push` (migrations live in `supabase/migrations/`).
4. ✉️ In Authentication → Providers enable Email with email confirmation, and add the frontend URL to Redirect URLs.
5. ▶️ `npm start` → http://localhost:4200

### 📖 Usage guide

1. **Sign up** with email and password, confirm the email, then log in.
2. **Income / Fixed expenses**: enter each entry by hand with its date and amount. Amounts use the Argentine format (`2.490.000,00`). Entries can be edited later.
3. **Subscriptions**: create with a first amount and the month it starts being charged. For a price increase use "Precios" → new amount and the month it applies from (earlier months do not change). "Dar de baja" charges it up to the visible month.
4. **Budget**: define monthly spending and investment per period.
5. **Dashboard / History**: totals, tithe and remaining balance for any month.

> 🌐 The repository (code, comments, specs) is in English; the app's interface is in Spanish and amounts are shown in `es-AR` / ARS.

## 📜 Scripts

| Command | What it does |
|---|---|
| `npm start` | 🔥 Development server |
| `npm run build` | 📦 Production build into `dist/nexum` |
| `npm test` | 🧪 Unit tests (Vitest, the default runner in Angular 22) |
| `npx cypress run` | 🌲 E2E tests (Supabase is faked, see [Testing](#-testing)) |

## 🔐 Environment variables

| Variable | Where | Description |
|---|---|---|
| `supabaseUrl`, `supabaseAnonKey` | `src/environments/*.ts` | Supabase project data. The anon key is public by design; security comes from the RLS policies. ⚠️ **Never** use the `service_role` key. |

## 🗄️ Database

Every table has a `user_id` and RLS: each user only sees and modifies their own rows. Periods use the `YYYY-MM` format; there is no start date: load data from whichever month you need.

| | Table | Contents |
|---|---|---|
| 💵 | `incomes` | Income (`SALARY` / `RENT` / `THIRTEENTH_SALARY`). The tithe is 10 % of salaries and aguinaldo; rent is excluded. |
| 🏠 | `fixed_expenses` | Fixed expenses by category. |
| 🔁 | `subscriptions` | Subscriptions, without an amount; `start_period` and `end_period` (null = active). |
| 💲 | `subscription_prices` | One price per `effective_period`; a month's cost uses the latest price whose period is ≤ that month. |
| 🎯 | `budgets` | Spending and investment budget per period (unique per user and period). |
| 📜 | `budget_changes` | History of budget changes; read-only, written by a trigger. |

The `create_subscription` function creates the subscription and its first price in a single transaction.

## 🧪 Testing

- **Unit tests** (`npm test`): calculations (tithe, monthly equivalents, price in force, remaining balance), services, the amount input and login/dashboard components.
- **E2E** (`cypress/`): every flow runs against an **in-memory fake of Supabase** (`cypress/support/fake-supabase.ts`) that fails any request it does not know, so the tests can never touch the real project.

> 🐧 On WSL, Cypress needs some system libraries (`libnspr4`, `libnss3`, …) installed with `apt` before it can run.

## 🚀 Deployment

Merging into `main` deploys to **Vercel production** through GitHub Actions (`.github/workflows/deploy.yml`): tests, then `vercel build --prod` and `vercel deploy --prebuilt --prod`. `ci.yml` runs the unit tests and the build on every pull request. The Cypress E2E suite is not part of CI: run it locally with `npm run e2e` (needs `npm start` running) when a change calls for it.

The real Supabase URL and anon key are never committed: `scripts/set-env.mjs` writes `src/environments/environment.ts` at build time from the `SUPABASE_URL` and `SUPABASE_ANON_KEY` secrets (`npm run build:prod`).

GitHub secrets required (Settings → Secrets and variables → Actions, environment `production`): `VERCEL_TOKEN`, `VERCEL_ORG_ID`, `VERCEL_PROJECT_ID`, `SUPABASE_URL`, `SUPABASE_ANON_KEY`.

One-time setup:
1. Create the Vercel project (`vercel link`) and disable its own Git auto-deploys, so only Actions deploys.
2. Add the secrets above and protect `main` and `develop` (PR required, status check `ci` required).
3. Add the Vercel URL to Supabase → Authentication → URL Configuration (Site URL and Redirect URLs).

> ⚠️ Development and production currently share one Supabase project; split them before storing real data.

## 🗺️ Specs

The project follows **Spec-Driven Development**. The specs live in [`.kiro/specs/personal-finance-dashboard/`](.kiro/specs/personal-finance-dashboard/) and are the source of truth:

| 📄 File | Purpose |
|---|---|
| `requirements.md` | What the system must do (11 requirements, numbered acceptance criteria) |
| `design.md` | How it is built (architecture, data models, SQL, security) |
| `tasks.md` | Implementation plan with checkboxes; progress is read from here |

## 🌿 Workflow

The project uses **git flow**: `main` (releases), `develop` (integration) and `feature/*`, `release/*`, `hotfix/*` branches. See [CONTRIBUTING.md](CONTRIBUTING.md) for the details and the commit conventions.

## 🤝 Contributing

1. Read the specs before changing behavior; if something is missing or contradictory, propose the spec change first.
2. Branch from `develop` with `feature/<topic>` and open a pull request back to `develop`.
3. Run `npm test` and `npm run build` before opening the PR.
