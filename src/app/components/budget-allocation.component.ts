import { Component, effect, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { BudgetChange } from '../models';
import { BudgetService } from '../services/budget.service';
import { NotificationService } from '../services/notification.service';
import { MoneyInputDirective } from '../utils/money-input.directive';
import { MoneyPipe } from '../utils/money.pipe';
import { currentPeriod } from '../utils/period';
import { FieldErrorComponent } from './field-error.component';
import { PeriodSelectorComponent } from './period-selector.component';

@Component({
  selector: 'app-budget-allocation',
  imports: [ReactiveFormsModule, FieldErrorComponent, MoneyInputDirective, PeriodSelectorComponent, MoneyPipe],
  template: `
    <h1>Presupuesto</h1>
    <app-period-selector [(period)]="period" />
    <form [formGroup]="form" (ngSubmit)="save()" novalidate>
      <div class="field">
        <label>Presupuesto de gastos mensuales
          <input appMoneyInput formControlName="monthly_spending_budget" placeholder="0,00" />
        </label>
        <app-field-error [control]="form.controls.monthly_spending_budget" label="El presupuesto" />
      </div>
      <div class="field">
        <label>Asignación para inversión
          <input appMoneyInput formControlName="investment_allocation" placeholder="0,00" />
        </label>
        <app-field-error [control]="form.controls.investment_allocation" label="La inversión" />
      </div>
      <div class="actions"><button type="submit" [disabled]="saving()">Guardar</button></div>
    </form>

    <h2>Historial de cambios</h2>
    <table>
      <thead><tr><th>Fecha</th><th>Período</th><th>Gastos mensuales</th><th>Inversión</th></tr></thead>
      <tbody>
        @for (c of history(); track c.id) {
          <tr>
            <td>{{ c.changed_at.slice(0, 10) }}</td><td>{{ c.period }}</td>
            <td>{{ c.monthly_spending_budget | money }}</td><td>{{ c.investment_allocation | money }}</td>
          </tr>
        } @empty { <tr><td colspan="4">Sin cambios registrados.</td></tr> }
      </tbody>
    </table>
  `,
})
export class BudgetAllocationComponent {
  private readonly fb = inject(FormBuilder);
  private readonly service = inject(BudgetService);
  private readonly notify = inject(NotificationService);

  readonly period = signal(currentPeriod());
  readonly history = signal<BudgetChange[]>([]);
  readonly saving = signal(false);
  readonly form = this.fb.group({
    monthly_spending_budget: this.fb.control<number | null>(null, [Validators.required, Validators.min(0.01)]),
    investment_allocation: this.fb.control<number | null>(null, [Validators.required, Validators.min(0.01)]),
  });

  constructor() {
    effect(() => {
      void this.loadPeriod(this.period());
    });
    void this.loadHistory();
  }

  private loadedPeriod: string | null = null;

  private async loadPeriod(period: string) {
    try {
      const b = await this.service.getBudgetByPeriod(period);
      const values = {
        monthly_spending_budget: b ? Number(b.monthly_spending_budget) : null,
        investment_allocation: b ? Number(b.investment_allocation) : null,
      };
      if (this.loadedPeriod === null && this.form.dirty) {
        // Late initial load: do not overwrite what the user has already started typing (nor its "touched" state)
        return;
      }
      // reset() only if the period changed; the first value loads without clearing the form state
      if (this.loadedPeriod === null) this.form.patchValue(values);
      else this.form.reset(values);
      this.loadedPeriod = period;
    } catch (e) {
      this.notify.fromError(e, 'No se pudo cargar el presupuesto.');
    }
  }

  private async loadHistory() {
    try {
      this.history.set(await this.service.getBudgetHistory());
    } catch (e) {
      this.notify.fromError(e, 'No se pudo cargar el historial.');
    }
  }

  async save() {
    this.form.markAllAsTouched();
    if (this.form.invalid) return;
    this.saving.set(true);
    try {
      const { monthly_spending_budget, investment_allocation } = this.form.getRawValue();
      await this.service.setBudgetAllocation({
        period: this.period(),
        monthly_spending_budget: monthly_spending_budget as number,
        investment_allocation: investment_allocation as number,
      });
      this.notify.success('Presupuesto guardado.');
      await this.loadHistory();
    } catch (e) {
      this.notify.fromError(e, 'No se pudo guardar el presupuesto.');
    } finally {
      this.saving.set(false);
    }
  }
}
