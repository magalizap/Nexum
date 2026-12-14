import { Component, computed, input } from '@angular/core';
import { MoneyPipe } from '../utils/money.pipe';

export interface TrendPoint { label: string; income: number; outflow: number; }

const MONTHS = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];
export const monthLabel = (period: string) => MONTHS[Number(period.slice(5, 7)) - 1];

/** Grouped bars of income vs. expenses per month, in SVG. */
@Component({
  selector: 'app-trend-chart',
  imports: [MoneyPipe],
  template: `
    <svg viewBox="0 0 600 240" role="img" aria-label="Ingresos y egresos de los últimos meses" class="chart">
      @for (g of grid(); track g.y) {
        <line [attr.x1]="40" [attr.x2]="590" [attr.y1]="g.y" [attr.y2]="g.y" class="grid" />
        <text x="34" [attr.y]="g.y + 4" text-anchor="end" class="axis">{{ g.text }}</text>
      }
      @for (b of bars(); track b.label) {
        <rect [attr.x]="b.x" [attr.y]="b.yIn" width="22" [attr.height]="b.hIn" rx="6" class="bar-in"><title>Ingresos {{ b.income | money }}</title></rect>
        <rect [attr.x]="b.x + 26" [attr.y]="b.yOut" width="22" [attr.height]="b.hOut" rx="6" class="bar-out"><title>Egresos {{ b.outflow | money }}</title></rect>
        <text [attr.x]="b.x + 24" y="228" text-anchor="middle" class="axis">{{ b.label }}</text>
      }
    </svg>
    <div class="legend"><span><i class="dot in"></i>Ingresos</span><span><i class="dot out"></i>Egresos</span></div>
  `,
})
export class TrendChartComponent {
  readonly points = input.required<TrendPoint[]>();

  private readonly max = computed(() => {
    const m = Math.max(1, ...this.points().flatMap((p) => [p.income, p.outflow]));
    const pow = 10 ** Math.floor(Math.log10(m));
    return Math.ceil(m / pow) * pow;
  });

  readonly grid = computed(() =>
    [0, 0.5, 1].map((f) => ({ y: 200 - f * 180, text: this.short(this.max() * f) })),
  );

  readonly bars = computed(() => {
    const pts = this.points();
    const slot = 550 / Math.max(pts.length, 1);
    const h = (v: number) => Math.max((v / this.max()) * 180, v > 0 ? 3 : 0);
    return pts.map((p, i) => ({
      ...p,
      x: 40 + i * slot + (slot - 48) / 2,
      hIn: h(p.income), yIn: 200 - h(p.income),
      hOut: h(p.outflow), yOut: 200 - h(p.outflow),
    }));
  });

  private short(v: number) {
    return v >= 1e6 ? `${+(v / 1e6).toFixed(1)}M` : v >= 1e3 ? `${+(v / 1e3).toFixed(0)}K` : `${v}`;
  }
}
