import { Injectable, inject } from '@angular/core';
import { DashboardSummary } from '../models';
import { remainingBalance } from '../utils/calculations';
import { shiftPeriod } from '../utils/period';
import { BudgetService } from './budget.service';
import { FixedExpenseService } from './fixed-expense.service';
import { IncomeService } from './income.service';
import { SubscriptionService } from './subscription.service';

@Injectable({ providedIn: 'root' })
export class DashboardService {
  private readonly incomes = inject(IncomeService);
  private readonly expenses = inject(FixedExpenseService);
  private readonly subscriptions = inject(SubscriptionService);
  private readonly budgets = inject(BudgetService);

  async getDashboardSummary(period: string): Promise<DashboardSummary> {
    const [totalIncome, totalFixedExpenses, totalSubscriptions, tithe, budget] = await Promise.all([
      this.incomes.getTotalIncome(period),
      this.expenses.getTotalFixedExpenses(period),
      this.subscriptions.getTotalSubscriptionCost(period),
      this.incomes.calculateTithe(period),
      this.budgets.getBudgetByPeriod(period),
    ]);
    const base = {
      totalIncome,
      totalFixedExpenses,
      totalSubscriptions,
      tithe,
      monthlyBudget: Number(budget?.monthly_spending_budget ?? 0),
      investmentAllocation: Number(budget?.investment_allocation ?? 0),
    };
    return { ...base, remainingBalance: remainingBalance(base) };
  }

  /** Summaries of the `months` periods ending at `period` (for the trend chart). */
  async getTrend(period: string, months = 6): Promise<{ period: string; summary: DashboardSummary }[]> {
    const periods = Array.from({ length: months }, (_, i) => shiftPeriod(period, i - (months - 1)));
    return Promise.all(periods.map(async (p) => ({ period: p, summary: await this.getDashboardSummary(p) })));
  }

  async calculateRemainingBalance(period: string): Promise<number> {
    return (await this.getDashboardSummary(period)).remainingBalance;
  }
}
