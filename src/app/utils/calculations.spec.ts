import { IncomeType, SubscriptionFrequency } from '../models';
import {
  isSubscriptionActiveIn,
  monthlyEquivalent,
  priceInEffect,
  remainingBalance,
  titheFromIncomes,
} from './calculations';

describe('calculateTithe (5.1, 5.3)', () => {
  it('is 10% of salaries', () => {
    expect(titheFromIncomes([{ type: IncomeType.SALARY, amount: 1_000_000 }])).toBe(100_000);
  });
  it('excludes rent', () => {
    expect(
      titheFromIncomes([
        { type: IncomeType.SALARY, amount: 500_000 },
        { type: IncomeType.RENT, amount: 300_000 },
      ]),
    ).toBe(50_000);
  });
  it('includes the thirteenth salary', () => {
    expect(
      titheFromIncomes([
        { type: IncomeType.SALARY, amount: 1_000_000 },
        { type: IncomeType.THIRTEENTH_SALARY, amount: 500_000 },
        { type: IncomeType.RENT, amount: 300_000 },
      ]),
    ).toBe(150_000);
  });
  it('sums several salaries and rounds to 2 decimals', () => {
    expect(
      titheFromIncomes([
        { type: IncomeType.SALARY, amount: 100.05 },
        { type: IncomeType.SALARY, amount: 0.1 },
      ]),
    ).toBe(10.02);
  });
  it('is 0 with no income', () => expect(titheFromIncomes([])).toBe(0));
});

describe('calculateMonthlyEquivalent (4.3)', () => {
  it('divides annual ones by 12', () => expect(monthlyEquivalent(120_000, SubscriptionFrequency.ANNUAL)).toBe(10_000));
  it('leaves monthly ones unchanged', () => expect(monthlyEquivalent(30_000, SubscriptionFrequency.MONTHLY)).toBe(30_000));
});

describe('price in force per period (4.7)', () => {
  const prices = [
    { effective_period: '2027-01', amount: 30_000 },
    { effective_period: '2027-03', amount: 32_000 },
  ];
  it('January and February keep the previous amount', () => {
    expect(priceInEffect(prices, '2027-01')).toBe(30_000);
    expect(priceInEffect(prices, '2027-02')).toBe(30_000);
  });
  it('the increase applies from March', () => {
    expect(priceInEffect(prices, '2027-03')).toBe(32_000);
    expect(priceInEffect(prices, '2027-12')).toBe(32_000);
  });
  it('returns undefined when there is no price before the period', () => {
    expect(priceInEffect(prices, '2026-12')).toBeUndefined();
  });
  it('does not depend on row order', () => {
    expect(priceInEffect([...prices].reverse(), '2027-02')).toBe(30_000);
  });
});

describe('subscription active in a period (4.8)', () => {
  const sub = { start_period: '2027-02', end_period: '2027-05' };
  it('does not count before start_period', () => expect(isSubscriptionActiveIn(sub, '2027-01')).toBe(false));
  it('counts from start_period to end_period inclusive', () => {
    expect(isSubscriptionActiveIn(sub, '2027-02')).toBe(true);
    expect(isSubscriptionActiveIn(sub, '2027-05')).toBe(true);
  });
  it('does not count after end_period', () => expect(isSubscriptionActiveIn(sub, '2027-06')).toBe(false));
  it('without end_period it is active', () => expect(isSubscriptionActiveIn({ start_period: '2027-01', end_period: null }, '2030-01')).toBe(true));
});

describe('calculateRemainingBalance (7.7)', () => {
  it('subtracts expenses, subscriptions, tithe, budget and investment', () => {
    expect(
      remainingBalance({
        totalIncome: 1_000_000,
        totalFixedExpenses: 200_000,
        totalSubscriptions: 30_000,
        tithe: 100_000,
        monthlyBudget: 300_000,
        investmentAllocation: 150_000,
      }),
    ).toBe(220_000);
  });
  it('can be negative', () => {
    expect(
      remainingBalance({ totalIncome: 0, totalFixedExpenses: 10, totalSubscriptions: 0, tithe: 0, monthlyBudget: 0, investmentAllocation: 0 }),
    ).toBe(-10);
  });
});
