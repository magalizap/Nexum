import { Component, effect, inject, signal } from '@angular/core';
import { DashboardSummary } from '../models';
import { DashboardService } from '../services/dashboard.service';
import { NotificationService } from '../services/notification.service';
import { currentPeriod } from '../utils/period';
import { PeriodSelectorComponent } from './period-selector.component';
import { SpinnerComponent } from './spinner.component';
import { SummaryCardsComponent } from './summary-cards.component';

/** Each period is computed only from its own records, so data from other periods is never altered (requirement 8.4). */
@Component({
  selector: 'app-historical-view',
  imports: [PeriodSelectorComponent, SummaryCardsComponent, SpinnerComponent],
  template: `
    <header class="page-header">
      <div><h1>Historial</h1><p class="subtitle">Período {{ period() }}</p></div>
      <app-period-selector [(period)]="period" />
    </header>
    @if (loading()) { <app-spinner /> }
    <app-summary-cards [summary]="summary()" />
  `,
})
export class HistoricalViewComponent {
  private readonly service = inject(DashboardService);
  private readonly notify = inject(NotificationService);

  readonly period = signal(currentPeriod());
  readonly summary = signal<DashboardSummary | null>(null);
  readonly loading = signal(false);

  constructor() {
    effect(() => {
      void this.load(this.period());
    });
  }

  private async load(period: string) {
    this.loading.set(true);
    try {
      this.summary.set(await this.service.getDashboardSummary(period));
    } catch (e) {
      this.notify.fromError(e, 'No se pudo cargar el período.');
    } finally {
      this.loading.set(false);
    }
  }
}
