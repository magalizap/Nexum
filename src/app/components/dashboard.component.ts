import { Component, computed, effect, inject, signal } from '@angular/core';
import { DashboardSummary } from '../models';
import { DashboardService } from '../services/dashboard.service';
import { NotificationService } from '../services/notification.service';
import { currentPeriod, round2 } from '../utils/period';
import { BreakdownComponent } from './breakdown.component';
import { PeriodSelectorComponent } from './period-selector.component';
import { SpinnerComponent } from './spinner.component';
import { SummaryCardsComponent } from './summary-cards.component';
import { monthLabel, TrendChartComponent, TrendPoint } from './trend-chart.component';

@Component({
  selector: 'app-dashboard',
  imports: [PeriodSelectorComponent, SummaryCardsComponent, SpinnerComponent, TrendChartComponent, BreakdownComponent],
  template: `
    <header class="page-header">
      <div><h1>Dashboard</h1><p class="subtitle">Período {{ period() }}</p></div>
      <app-period-selector [(period)]="period" />
    </header>
    @if (loading()) { <app-spinner /> }
    <app-summary-cards [summary]="summary()" />
    @if (summary(); as s) {
      <div class="grid-2">
        <section class="card panel"><h2>Ingresos vs. egresos</h2><app-trend-chart [points]="trend()" /></section>
        <section class="card panel"><h2>Cómo se reparte el mes</h2><app-breakdown [summary]="s" /></section>
      </div>
    }
  `,
})
export class DashboardComponent {
  private readonly service = inject(DashboardService);
  private readonly notify = inject(NotificationService);

  readonly period = signal(currentPeriod());
  readonly summary = signal<DashboardSummary | null>(null);
  private readonly series = signal<{ period: string; summary: DashboardSummary }[]>([]);
  readonly loading = signal(false);

  readonly trend = computed<TrendPoint[]>(() =>
    this.series().map(({ period, summary: s }) => ({
      label: monthLabel(period),
      income: s.totalIncome,
      outflow: round2(s.totalIncome - s.remainingBalance),
    })),
  );

  constructor() {
    effect(() => {
      void this.load(this.period());
    });
  }

  private async load(period: string) {
    this.loading.set(true);
    try {
      const series = await this.service.getTrend(period, 6);
      this.series.set(series);
      this.summary.set(series.find((x) => x.period === period)?.summary ?? (await this.service.getDashboardSummary(period)));
    } catch (e) {
      this.notify.fromError(e, 'No se pudo cargar el dashboard.');
    } finally {
      this.loading.set(false);
    }
  }
}
