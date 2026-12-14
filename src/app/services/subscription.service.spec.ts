import { TestBed } from '@angular/core/testing';
import { SubscriptionFrequency } from '../models';
import { AuthService } from './auth.service';
import { SubscriptionService } from './subscription.service';
import { SupabaseService } from './supabase.service';

const subs = [
  { id: 'a', name: 'Netflix', frequency: 'MONTHLY', start_period: '2027-01', end_period: null },
  { id: 'b', name: 'Gym', frequency: 'MONTHLY', start_period: '2027-01', end_period: '2027-02' },
  { id: 'c', name: 'Dominio', frequency: 'ANNUAL', start_period: '2027-01', end_period: null },
];
const prices = [
  { subscription_id: 'a', effective_period: '2027-01', amount: 30_000 },
  { subscription_id: 'a', effective_period: '2027-03', amount: 32_000 },
  { subscription_id: 'b', effective_period: '2027-01', amount: 10_000 },
  { subscription_id: 'c', effective_period: '2027-01', amount: 120_000 },
];

/** Fake client: filters subscription_prices with lte('effective_period', P) as PostgREST would. */
function fakeClient() {
  return {
    from: (table: string) => ({
      select: () => {
        const rows = table === 'subscriptions' ? subs : prices;
        const result = Promise.resolve({ data: rows, error: null });
        return Object.assign(result, {
          order: () => result,
          lte: (_col: string, value: string) =>
            Promise.resolve({ data: prices.filter((p) => p.effective_period <= value), error: null }),
        });
      },
    }),
  };
}

describe('SubscriptionService (4.7, 4.8)', () => {
  let service: SubscriptionService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        { provide: SupabaseService, useValue: { client: fakeClient() } },
        { provide: AuthService, useValue: {} },
      ],
    });
    service = TestBed.inject(SubscriptionService);
  });

  it('an increase from March does not change January or February', async () => {
    expect((await service.getActiveSubscriptions('2027-01')).find((s) => s.id === 'a')?.amount).toBe(30_000);
    expect((await service.getActiveSubscriptions('2027-02')).find((s) => s.id === 'a')?.amount).toBe(30_000);
    expect((await service.getActiveSubscriptions('2027-03')).find((s) => s.id === 'a')?.amount).toBe(32_000);
  });

  it('an inactive subscription does not count after its end_period', async () => {
    const feb = (await service.getActiveSubscriptions('2027-02')).map((s) => s.id);
    const mar = (await service.getActiveSubscriptions('2027-03')).map((s) => s.id);
    expect(feb).toContain('b');
    expect(mar).not.toContain('b');
  });

  it('the period cost uses the price in force and the monthly equivalent of annual ones', async () => {
    expect(await service.getTotalSubscriptionCost('2027-01')).toBe(30_000 + 10_000 + 10_000);
    expect(await service.getTotalSubscriptionCost('2027-03')).toBe(32_000 + 10_000);
  });

  it('calculateMonthlyEquivalent divides annual ones by 12', () => {
    expect(service.calculateMonthlyEquivalent(120_000, SubscriptionFrequency.ANNUAL)).toBe(10_000);
  });
});
