import { Component, model } from '@angular/core';
import { isValidPeriod, shiftPeriod } from '../utils/period';

@Component({
  selector: 'app-period-selector',
  template: `
    <div class="period-selector">
      <button type="button" (click)="move(-1)" aria-label="Mes anterior">‹</button>
      <input type="month" [value]="period()" (change)="pick($event)" aria-label="Período" />
      <button type="button" (click)="move(1)" aria-label="Mes siguiente">›</button>
    </div>
  `,
})
export class PeriodSelectorComponent {
  readonly period = model.required<string>();

  move(months: number) {
    this.period.set(shiftPeriod(this.period(), months));
  }

  pick(event: Event) {
    const value = (event.target as HTMLInputElement).value;
    if (isValidPeriod(value)) this.period.set(value);
  }
}
