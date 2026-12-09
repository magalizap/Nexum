import { TestBed } from '@angular/core/testing';
import { AuthService } from './auth.service';
import { SubscriptionService } from './subscription.service';
import { SupabaseService } from './supabase.service';

/** Fake client for the update().eq().is().select().maybeSingle() chain; `rows` is what the database returns. */
function client(rows: unknown[], calls: string[]) {
  const q: any = {
    eq: () => q,
    is: (col: string, v: unknown) => { calls.push(`is:${col}:${v}`); return q; },
    select: () => q,
    maybeSingle: async () => ({ data: rows[0] ?? null, error: null }),
  };
  return { from: () => ({ update: () => q }) };
}

describe('SubscriptionService.setSubscriptionActive (4.9)', () => {
  const make = (rows: unknown[], calls: string[] = []) => {
    TestBed.configureTestingModule({ providers: [{ provide: SupabaseService, useValue: { client: client(rows, calls) } }, { provide: AuthService, useValue: {} }] });
    return TestBed.inject(SubscriptionService);
  };

  it('deactivating only updates rows with a null end_period', async () => {
    const calls: string[] = [];
    await make([{ id: 'a' }], calls).setSubscriptionActive('a', false, '2026-12');
    expect(calls).toContain('is:end_period:null');
  });

  it('rejects deactivating an already deactivated subscription', async () => {
    await expect(make([]).setSubscriptionActive('a', false, '2026-12')).rejects.toThrow('ya está dada de baja');
  });

  it('reactivating does not require a null end_period', async () => {
    const calls: string[] = [];
    await make([{ id: 'a' }], calls).setSubscriptionActive('a', true);
    expect(calls).not.toContain('is:end_period:null');
  });
});
