import { Component, computed, effect, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { FixedExpense, FixedExpenseCategory, FixedExpenseDTO } from '../models';
import { FixedExpenseService } from '../services/fixed-expense.service';
import { NotificationService } from '../services/notification.service';
import { MoneyInputDirective } from '../utils/money-input.directive';
import { MoneyPipe } from '../utils/money.pipe';
import { currentPeriod, round2 } from '../utils/period';
import { FieldErrorComponent } from './field-error.component';
import { IconComponent } from './icon.component';
import { PeriodSelectorComponent } from './period-selector.component';

const CATEGORY_LABELS: Record<FixedExpenseCategory, string> = {
  [FixedExpenseCategory.INSURANCE]: 'Seguro',
  [FixedExpenseCategory.MORTGAGE]: 'Préstamo hipotecario',
  [FixedExpenseCategory.MUNICIPAL_TAX]: 'Impuesto municipal',
  [FixedExpenseCategory.PROPERTY_TAX]: 'Impuesto inmobiliario',
};

@Component({
  selector: 'app-fixed-expenses',
  imports: [ReactiveFormsModule, MoneyInputDirective, IconComponent, FieldErrorComponent, PeriodSelectorComponent, MoneyPipe],
  template: `
    <h1>Gastos fijos</h1>
    <form [formGroup]="form" (ngSubmit)="save()" novalidate>
      <label>Categoría
        <select formControlName="category">
          @for (c of categories; track c.value) { <option [value]="c.value">{{ c.label }}</option> }
        </select>
      </label>
      <div class="field">
        <label>Monto <input appMoneyInput formControlName="amount" placeholder="0,00" /></label>
        <app-field-error [control]="form.controls.amount" label="El monto" />
      </div>
      <div class="field">
        <label>Fecha de pago <input type="date" formControlName="payment_date" /></label>
        <app-field-error [control]="form.controls.payment_date" label="La fecha de pago" />
      </div>
      <div class="actions">
        <button type="submit" [disabled]="saving()">{{ editingId() ? 'Actualizar' : 'Guardar' }}</button>
        @if (editingId()) { <button type="button" class="secondary" (click)="cancelEdit()">Cancelar</button> }
      </div>
    </form>

    <h2>Historial</h2>
    <app-period-selector [(period)]="period" />
    <label class="check"><input type="checkbox" [checked]="showAll()" (change)="showAll.set(!showAll())" />Ver todo el historial</label>
    <p>Total del período: <strong>{{ total() | money }}</strong></p>
    <table>
      <thead><tr><th>Fecha de pago</th><th>Categoría</th><th>Monto</th><th></th></tr></thead>
      <tbody>
        @for (e of expenses(); track e.id) {
          <tr>
            <td>{{ e.payment_date }}</td>
            <td><app-icon [name]="e.category" />{{ label(e.category) }}</td>
            <td>{{ e.amount | money }}</td>
            <td class="row-actions">
              @if (confirmingId() === e.id) {
                <span>¿Eliminar?</span>
                <button type="button" class="danger" (click)="remove(e)">Sí, eliminar</button>
                <button type="button" (click)="confirmingId.set(null)">No</button>
              } @else {
                <button type="button" (click)="edit(e)">Editar</button>
                <button type="button" (click)="confirmingId.set(e.id)">Eliminar</button>
              }
            </td>
          </tr>
        } @empty { <tr><td colspan="4">Sin gastos fijos.</td></tr> }
      </tbody>
    </table>
  `,
})
export class FixedExpensesComponent {
  private readonly fb = inject(FormBuilder);
  private readonly service = inject(FixedExpenseService);
  private readonly notify = inject(NotificationService);

  readonly categories = Object.values(FixedExpenseCategory).map((value) => ({ value, label: CATEGORY_LABELS[value] }));
  readonly period = signal(currentPeriod());
  readonly showAll = signal(false);
  readonly expenses = signal<FixedExpense[]>([]);
  readonly total = computed(() => round2(this.expenses().reduce((s, e) => s + Number(e.amount), 0)));
  readonly saving = signal(false);
  readonly editingId = signal<string | null>(null);
  readonly confirmingId = signal<string | null>(null);

  readonly form = this.fb.group({
    category: this.fb.nonNullable.control(FixedExpenseCategory.INSURANCE, Validators.required),
    amount: this.fb.control<number | null>(null, [Validators.required, Validators.min(0.01)]),
    payment_date: this.fb.nonNullable.control('', Validators.required),
  });

  constructor() {
    effect(() => {
      void this.load(this.showAll() ? undefined : this.period());
    });
  }

  label(c: FixedExpenseCategory) { return CATEGORY_LABELS[c]; }

  private async load(period?: string) {
    try {
      this.expenses.set(await this.service.getFixedExpensesByPeriod(period));
    } catch (e) {
      this.notify.fromError(e, 'No se pudieron cargar los gastos fijos.');
    }
  }

  edit(e: FixedExpense) {
    this.confirmingId.set(null);
    this.editingId.set(e.id);
    this.form.reset({ category: e.category, amount: Number(e.amount), payment_date: e.payment_date });
  }

  cancelEdit() {
    this.editingId.set(null);
    this.form.reset({ category: FixedExpenseCategory.INSURANCE, amount: null, payment_date: '' });
  }

  async save() {
    this.form.markAllAsTouched();
    if (this.form.invalid) return;
    this.saving.set(true);
    try {
      const dto = this.form.getRawValue() as FixedExpenseDTO;
      const id = this.editingId();
      if (id) await this.service.updateFixedExpense(id, dto);
      else await this.service.createFixedExpense(dto);
      this.notify.success('Gasto fijo guardado.');
      this.cancelEdit();
      await this.load(this.showAll() ? undefined : this.period());
    } catch (e) {
      this.notify.fromError(e, 'No se pudo guardar el gasto fijo.');
    } finally {
      this.saving.set(false);
    }
  }

  async remove(e: FixedExpense) {
    try {
      await this.service.deleteFixedExpense(e.id);
      if (this.editingId() === e.id) this.cancelEdit();
      this.confirmingId.set(null);
      this.notify.success('Gasto fijo eliminado.');
      await this.load(this.showAll() ? undefined : this.period());
    } catch (err) {
      this.notify.fromError(err, 'No se pudo eliminar el gasto fijo.');
    }
  }
}
