import { Income, IncomeType, SubscriptionFrequency, SubscriptionPrice } from '../models';
import { round2 } from './period';

export const TITHE_RATE = 0.1;

/** 10% of salary and thirteenth salary; rent is excluded (requirements 5.1, 5.3). */
export function titheFromIncomes(incomes: Pick<Income, 'type' | 'amount'>[]): number {
  const salary = incomes
    .filter((i) => i.type === IncomeType.SALARY || i.type === IncomeType.THIRTEENTH_SALARY)
    .reduce((sum, i) => sum + Number(i.amount), 0);
  return round2(salary * TITHE_RATE);
}

/** Monthly cost of a subscription: annual ones are divided by 12 (requirement 4.3). */
export function monthlyEquivalent(amount: number, frequency: SubscriptionFrequency): number {
  return round2(frequency === SubscriptionFrequency.ANNUAL ? amount / 12 : amount);
}

/** A subscription is active in P if start <= P and (end is null or P <= end) (requirement 4.8). */
export function isSubscriptionActiveIn(
  sub: { start_period: string; end_period?: string | null },
  period: string,
): boolean {
  return sub.start_period <= period && (sub.end_period == null || period <= sub.end_period);
}

/** Price in force in a period: the one with the greatest effective_period <= period (requirement 4.7). */
export function priceInEffect(
  prices: Pick<SubscriptionPrice, 'effective_period' | 'amount'>[],
  period: string,
): number | undefined {
  let best: Pick<SubscriptionPrice, 'effective_period' | 'amount'> | undefined;
  for (const p of prices) {
    if (p.effective_period <= period && (!best || p.effective_period > best.effective_period)) best = p;
  }
  return best === undefined ? undefined : Number(best.amount);
}

/** income - fixed expenses - subscriptions - tithe - budget - investment (requirement 7.7). */
export function remainingBalance(s: {
  totalIncome: number;
  totalFixedExpenses: number;
  totalSubscriptions: number;
  tithe: number;
  monthlyBudget: number;
  investmentAllocation: number;
}): number {
  return round2(
    s.totalIncome - s.totalFixedExpenses - s.totalSubscriptions - s.tithe - s.monthlyBudget - s.investmentAllocation,
  );
}
