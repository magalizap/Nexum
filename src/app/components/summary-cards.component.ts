import { Component, input } from '@angular/core';
import { DashboardSummary } from '../models';
import { MoneyPipe } from '../utils/money.pipe';

@Component({
  selector: 'app-summary-cards',
  imports: [MoneyPipe],
  template: `
    @if (summary(); as s) {
      <section class="tiles">
        <article class="card tile primary"><h3>Ingresos</h3><p class="value">{{ s.totalIncome | money }}</p></article>
        <article class="card tile"><h3>Gastos fijos</h3><p class="value">{{ s.totalFixedExpenses | money }}</p></article>
        <article class="card tile"><h3>Suscripciones</h3><p class="value">{{ s.totalSubscriptions | money }}</p></article>
        <article class="card tile"><h3>Diezmo</h3><p class="value">{{ s.tithe | money }}</p></article>
        <article class="card tile"><h3>Presupuesto mensual</h3><p class="value">{{ s.monthlyBudget | money }}</p></article>
        <article class="card tile"><h3>Inversión</h3><p class="value">{{ s.investmentAllocation | money }}</p></article>
        <article class="card tile balance" [class.negative]="s.remainingBalance < 0">
          <h3>Balance restante</h3><p class="value">{{ s.remainingBalance | money }}</p>
        </article>
      </section>
    }
  `,
})
export class SummaryCardsComponent {
  readonly summary = input.required<DashboardSummary | null>();
}
