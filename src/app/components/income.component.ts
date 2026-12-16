import { Component, computed, effect, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Income, IncomeDTO, IncomeType } from '../models';
import { IncomeService } from '../services/income.service';
import { NotificationService } from '../services/notification.service';
import { MoneyInputDirective } from '../utils/money-input.directive';
import { MoneyPipe } from '../utils/money.pipe';
import { currentPeriod, round2 } from '../utils/period';
import { FieldErrorComponent } from './field-error.component';
import { IconComponent } from './icon.component';
import { PeriodSelectorComponent } from './period-selector.component';

const TYPE_LABELS: Record<IncomeType, string> = {
  [IncomeType.SALARY]: 'Salario',
  [IncomeType.RENT]: 'Alquiler',
  [IncomeType.THIRTEENTH_SALARY]: 'Aguinaldo',
};

@Component({
  selector: 'app-income',
  imports: [ReactiveFormsModule, MoneyInputDirective, IconComponent, FieldErrorComponent, PeriodSelectorComponent, MoneyPipe],
  template: `
    <h1>Ingresos</h1>
    <form [formGroup]="form" (ngSubmit)="save()" novalidate>
      <label>Tipo
        <select formControlName="type">
          @for (t of types; track t) { <option [value]="t">{{ typeLabels[t] }}</option> }
        </select>
      </label>
      <div class="field">
        <label>Monto <input appMoneyInput formControlName="amount" placeholder="0,00" /></label>
        <app-field-error [control]="form.controls.amount" label="El monto" />
      </div>
      <div class="field">
        <label>Fecha <input type="date" formControlName="date" /></label>
        <app-field-error [control]="form.controls.date" label="La fecha" />
      </div>
      <label>Descripción <input type="text" formControlName="description" placeholder="Opcional" /></label>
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
      <thead><tr><th>Fecha</th><th>Tipo</th><th>Monto</th><th>Descripción</th><th></th></tr></thead>
      <tbody>
        @for (i of incomes(); track i.id) {
          <tr>
            <td>{{ i.date }}</td>
            <td><app-icon [name]="i.type" />{{ typeLabels[i.type] }}</td>
            <td>{{ i.amount | money }}</td><td>{{ i.description }}</td>
            <td class="row-actions">
              @if (confirmingId() === i.id) {
                <span>¿Eliminar?</span>
                <button type="button" class="danger" (click)="remove(i)">Sí, eliminar</button>
                <button type="button" (click)="confirmingId.set(null)">No</button>
              } @else {
                <button type="button" (click)="edit(i)">Editar</button>
                <button type="button" (click)="confirmingId.set(i.id)">Eliminar</button>
              }
            </td>
          </tr>
        } @empty { <tr><td colspan="5">Sin ingresos.</td></tr> }
      </tbody>
    </table>
  `,
})
export class IncomeComponent {
  private readonly fb = inject(FormBuilder);
  private readonly service = inject(IncomeService);
  private readonly notify = inject(NotificationService);

  readonly types = Object.values(IncomeType);
  readonly typeLabels = TYPE_LABELS;
  readonly period = signal(currentPeriod());
  readonly showAll = signal(false);
  readonly incomes = signal<Income[]>([]);
  readonly total = computed(() => round2(this.incomes().reduce((s, i) => s + Number(i.amount), 0)));
  readonly saving = signal(false);
  readonly editingId = signal<string | null>(null);
  readonly confirmingId = signal<string | null>(null);

  readonly form = this.fb.group({
    type: this.fb.nonNullable.control(IncomeType.SALARY, Validators.required),
    amount: this.fb.control<number | null>(null, [Validators.required, Validators.min(0.01)]),
    date: this.fb.nonNullable.control('', Validators.required),
    description: this.fb.nonNullable.control(''),
  });

  constructor() {
    effect(() => {
      void this.load(this.showAll() ? undefined : this.period());
    });
  }

  private async load(period?: string) {
    try {
      this.incomes.set(await this.service.getIncomesByPeriod(period));
    } catch (e) {
      this.notify.fromError(e, 'No se pudieron cargar los ingresos.');
    }
  }

  edit(i: Income) {
    this.confirmingId.set(null);
    this.editingId.set(i.id);
    this.form.reset({ type: i.type, amount: Number(i.amount), date: i.date, description: i.description ?? '' });
  }

  cancelEdit() {
    this.editingId.set(null);
    this.form.reset({ type: IncomeType.SALARY, amount: null, date: '', description: '' });
  }

  async save() {
    this.form.markAllAsTouched();
    if (this.form.invalid) return;
    this.saving.set(true);
    try {
      const dto = this.form.getRawValue() as IncomeDTO;
      const id = this.editingId();
      if (id) await this.service.updateIncome(id, dto);
      else await this.service.createIncome(dto);
      this.notify.success('Ingreso guardado.');
      this.cancelEdit();
      await this.load(this.showAll() ? undefined : this.period());
    } catch (e) {
      this.notify.fromError(e, 'No se pudo guardar el ingreso.');
    } finally {
      this.saving.set(false);
    }
  }

  async remove(i: Income) {
    try {
      await this.service.deleteIncome(i.id);
      if (this.editingId() === i.id) this.cancelEdit();
      this.confirmingId.set(null);
      this.notify.success('Ingreso eliminado.');
      await this.load(this.showAll() ? undefined : this.period());
    } catch (e) {
      this.notify.fromError(e, 'No se pudo eliminar el ingreso.');
    }
  }
}
