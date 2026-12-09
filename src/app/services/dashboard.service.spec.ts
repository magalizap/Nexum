import { TestBed } from '@angular/core/testing';
import { BudgetService } from './budget.service';
import { DashboardService } from './dashboard.service';
import { FixedExpenseService } from './fixed-expense.service';
import { IncomeService } from './income.service';
import { SubscriptionService } from './subscription.service';

describe('DashboardService (7.7)', () => {
  function setup(budget: unknown) {
    TestBed.configureTestingModule({
      providers: [
        { provide: IncomeService, useValue: { getTotalIncome: async () => 1_000_000, calculateTithe: async () => 100_000 } },
        { provide: FixedExpenseService, useValue: { getTotalFixedExpenses: async () => 200_000 } },
        { provide: SubscriptionService, useValue: { getTotalSubscriptionCost: async () => 50_000 } },
        { provide: BudgetService, useValue: { getBudgetByPeriod: async () => budget } },
      ],
    });
    return TestBed.inject(DashboardService);
  }

  it('consolidates totals and computes the remaining balance', async () => {
    const s = await setup({ monthly_spending_budget: '300000.00', investment_allocation: '150000.00' }).getDashboardSummary('2027-01');
    expect(s.remainingBalance).toBe(200_000);
    expect(s.monthlyBudget).toBe(300_000);
  });

  it('uses 0 when no budget is defined', async () => {
    const s = await setup(null).getDashboardSummary('2027-01');
    expect(s.monthlyBudget).toBe(0);
    expect(s.remainingBalance).toBe(650_000);
  });

  it('the trend returns the 6 months ending at the period, with no start limit', async () => {
    const trend = await setup(null).getTrend('2026-12', 6);
    expect(trend.map((x) => x.period)).toEqual(['2026-07', '2026-08', '2026-09', '2026-10', '2026-11', '2026-12']);
  });
});
