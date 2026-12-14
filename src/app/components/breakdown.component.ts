import { Component, computed, input } from '@angular/core';
import { DashboardSummary } from '../models';
import { MoneyPipe } from '../utils/money.pipe';

/** How the month's income is split. Bars are proportional to income. */
@Component({
  selector: 'app-breakdown',
  imports: [MoneyPipe],
  template: `
    <ul class="breakdown">
      @for (r of rows(); track r.label) {
        <li>
          <div class="row"><span>{{ r.label }}</span><strong>{{ r.value | money }}</strong></div>
          <div class="track"><div class="fill" [class]="r.tone" [style.width.%]="r.pct"></div></div>
        </li>
      }
    </ul>
  `,
})
export class BreakdownComponent {
  readonly summary = input.required<DashboardSummary>();

  readonly rows = computed(() => {
    const s = this.summary();
    const base = Math.max(s.totalIncome, 1);
    const row = (label: string, value: number, tone: string) => ({
      label, value, tone, pct: Math.min(100, Math.max(0, (value / base) * 100)),
    });
    return [
      row('Gastos fijos', s.totalFixedExpenses, 'dark'),
      row('Suscripciones', s.totalSubscriptions, 'mid'),
      row('Diezmo', s.tithe, 'light'),
      row('Presupuesto mensual', s.monthlyBudget, 'mid'),
      row('Inversión', s.investmentAllocation, 'dark'),
      row('Balance restante', s.remainingBalance, 'brand'),
    ];
  });
}
