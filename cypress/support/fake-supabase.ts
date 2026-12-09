/**
 * In-memory fake Supabase backend for the E2E tests.
 * - Intercepts ALL calls to *.supabase.co. Any call that is not faked responds 599 and fails the test,
 *   so no test can touch the real project.
 * - Emulates just the PostgREST features the app uses: eq/lte/is.null filters, order, single, upsert, delete, rpc.
 */
import { environment } from '../../src/environments/environment.development';

// supabase-js stores the session under sb-<project ref>-auth-token; the ref comes from the configured URL.
export const SUPABASE_REF = new URL(environment.supabaseUrl).hostname.split('.')[0];
export const USER = { id: '11111111-1111-4111-8111-111111111111', email: 'tester@example.com' };
export const NOW = '2026-12-09T12:00:00Z';

type Row = Record<string, any>;
export interface Seed {
  incomes?: Row[];
  fixed_expenses?: Row[];
  subscriptions?: Row[];
  subscription_prices?: Row[];
  budgets?: Row[];
}

export class FakeBackend {
  tables: Record<string, Row[]> = { incomes: [], fixed_expenses: [], subscriptions: [], subscription_prices: [], budgets: [], budget_changes: [] };
  failures: string[] = [];
  private seq = 0;

  constructor(seed: Seed = {}) {
    for (const [t, rows] of Object.entries(seed)) this.tables[t] = rows.map((r: Row) => this.withDefaults(t, r));
  }

  id() { return `00000000-0000-4000-8000-${String(++this.seq).padStart(12, '0')}`; }

  private withDefaults(table: string, r: Row): Row {
    const base: Row = { id: this.id(), user_id: USER.id, created_at: NOW, updated_at: NOW };
    if (table === 'subscriptions') Object.assign(base, { end_period: null });
    return { ...base, ...r };
  }

  /** Applies the query-string filters (?col=eq.x&col=lte.x&col=is.null). */
  private filter(rows: Row[], params: URLSearchParams): Row[] {
    const reserved = new Set(['select', 'order', 'on_conflict', 'limit', 'columns']);
    let out = rows;
    params.forEach((value, col) => {
      if (reserved.has(col)) return;
      const [op, ...rest] = value.split('.');
      const arg = rest.join('.');
      out = out.filter((r) => {
        const v = r[col];
        if (op === 'eq') return String(v) === arg;
        if (op === 'lte') return String(v) <= arg;
        if (op === 'gte') return String(v) >= arg;
        if (op === 'is') return arg === 'null' ? v === null || v === undefined : String(v) === arg;
        return true;
      });
    });
    const order = params.get('order');
    if (order) {
      const [col, dir] = order.split('.');
      out = [...out].sort((a, b) => (String(a[col]) < String(b[col]) ? -1 : String(a[col]) > String(b[col]) ? 1 : 0) * (dir === 'desc' ? -1 : 1));
    }
    return out;
  }

  /** Returns [status, body] for a PostgREST request. */
  handle(method: string, path: string, params: URLSearchParams, body: any, accept: string): [number, any] {
    const name = path.replace(/^.*\/rest\/v1\//, '');
    if (name.startsWith('rpc/')) return this.rpc(name.slice(4), body);
    const rows = this.tables[name];
    if (!rows) return [404, { code: 'PGRST205', message: `Tabla ${name} no existe` }];
    const wantObject = accept.includes('vnd.pgrst.object');
    const respond = (list: Row[]): [number, any] => {
      if (!wantObject) return [200, list];
      return list.length === 1 ? [200, list[0]] : [406, { code: 'PGRST116', details: `The result contains ${list.length} rows`, message: 'JSON object requested, multiple (or no) rows returned' }];
    };

    if (method === 'GET') return [200, wantObject ? respond(this.filter(rows, params))[1] : this.filter(rows, params)];
    if (method === 'POST') {
      const input: Row[] = Array.isArray(body) ? body : [body];
      const saved: Row[] = [];
      const conflict = params.get('on_conflict')?.split(',');
      for (const item of input) {
        const existing = conflict ? rows.find((r) => conflict.every((c) => r[c] === item[c])) : undefined;
        if (existing) { Object.assign(existing, item, { updated_at: NOW }); saved.push(existing); this.afterWrite(name, existing); }
        else { const row = this.withDefaults(name, item); rows.push(row); saved.push(row); this.afterWrite(name, row); }
      }
      return wantObject ? respond(saved) : [201, saved];
    }
    if (method === 'PATCH') {
      const hit = this.filter(rows, params);
      hit.forEach((r) => { Object.assign(r, body, { updated_at: NOW }); this.afterWrite(name, r); });
      return respond(hit);
    }
    if (method === 'DELETE') {
      const hit = this.filter(rows, params);
      this.tables[name] = rows.filter((r) => !hit.includes(r));
      return [204, null];
    }
    return [405, { message: 'método no soportado' }];
  }

  /** Emulates the log_budget_change trigger. */
  private afterWrite(table: string, row: Row) {
    if (table === 'budgets') {
      this.tables['budget_changes'].push({
        id: this.id(), user_id: row['user_id'], period: row['period'], changed_at: NOW,
        monthly_spending_budget: row['monthly_spending_budget'], investment_allocation: row['investment_allocation'],
      });
    }
  }

  private rpc(fn: string, args: Row): [number, any] {
    if (fn !== 'create_subscription') return [404, { code: 'PGRST202', message: `Función ${fn} no existe` }];
    const sub = this.withDefaults('subscriptions', { name: args['p_name'], frequency: args['p_frequency'], renewal_date: args['p_renewal_date'], start_period: args['p_start_period'] });
    this.tables['subscriptions'].push(sub);
    this.tables['subscription_prices'].push(this.withDefaults('subscription_prices', { subscription_id: sub['id'], effective_period: args['p_start_period'], amount: args['p_amount'] }));
    return [200, sub['id']];
  }
}

const b64 = (o: unknown) => btoa(JSON.stringify(o)).replace(/=+$/, '');

export function fakeSession() {
  const exp = Math.floor(new Date(NOW).getTime() / 1000) + 24 * 3600;
  return {
    access_token: `${b64({ alg: 'HS256', typ: 'JWT' })}.${b64({ sub: USER.id, exp, role: 'authenticated' })}.firma`,
    token_type: 'bearer', expires_in: 86400, expires_at: exp, refresh_token: 'refresh-fake',
    user: { id: USER.id, email: USER.email, aud: 'authenticated', role: 'authenticated', app_metadata: {}, user_metadata: {}, created_at: NOW },
  };
}

/** Installs the fake backend. Call before cy.visit. */
export function installFakeSupabase(db: FakeBackend, opts: { validPassword?: string } = {}) {
  const password = opts.validPassword ?? 'secreto123';
  // Safety net: anything not explicitly faked fails (recorded in db.failures).
  cy.intercept('https://*.supabase.co/**', (req) => {
    db.failures.push(`${req.method} ${req.url}`);
    req.reply({ statusCode: 599, body: { message: 'Llamada sin simular' } });
  });
  cy.intercept('POST', '**/auth/v1/token*', (req) => {
    if (req.body?.password === password) req.reply({ statusCode: 200, body: fakeSession() });
    else req.reply({ statusCode: 400, body: { code: 400, error_code: 'invalid_credentials', msg: 'Invalid login credentials' } });
  });
  cy.intercept('POST', '**/auth/v1/signup*', { statusCode: 200, body: { id: USER.id, email: USER.email, aud: 'authenticated', identities: [] } });
  cy.intercept('POST', '**/auth/v1/logout*', { statusCode: 204, body: '' });
  cy.intercept('GET', '**/auth/v1/user*', { statusCode: 200, body: fakeSession().user });
  cy.intercept('**/rest/v1/**', (req) => {
    const url = new URL(req.url);
    const [status, body] = db.handle(req.method, url.pathname, url.searchParams, req.body, String(req.headers['accept'] ?? ''));
    // PostgREST always responds JSON; a bare string (rpc id) must be quoted
    req.reply({ statusCode: status, body: typeof body === 'string' ? JSON.stringify(body) : (body ?? ''), headers: { 'content-type': 'application/json' } });
  });
}
