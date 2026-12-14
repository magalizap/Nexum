import { Component, effect, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Subscription, SubscriptionDTO, SubscriptionFrequency, SubscriptionPrice, SubscriptionWithPrice } from '../models';
import { NotificationService } from '../services/notification.service';
import { SubscriptionService } from '../services/subscription.service';
import { monthlyEquivalent } from '../utils/calculations';
import { chargeDateFor, formatDate } from '../utils/charge-date';
import { MoneyInputDirective } from '../utils/money-input.directive';
import { MoneyPipe } from '../utils/money.pipe';
import { currentPeriod } from '../utils/period';
import { FieldErrorComponent } from './field-error.component';
import { PeriodSelectorComponent } from './period-selector.component';

const PERIOD_PATTERN = '^[0-9]{4}-(0[1-9]|1[0-2])$';

@Component({
  selector: 'app-subscriptions',
  imports: [ReactiveFormsModule, MoneyInputDirective, FieldErrorComponent, PeriodSelectorComponent, MoneyPipe],
  template: `
    <h1>Suscripciones</h1>
    <form [formGroup]="form" (ngSubmit)="create()" novalidate>
      <div class="field">
        <label>Nombre <input type="text" formControlName="name" placeholder="Ej.: Netflix" /></label>
        <app-field-error [control]="form.controls.name" label="El nombre" />
      </div>
      <div class="field">
        <label>Monto <input appMoneyInput formControlName="amount" placeholder="0,00" /></label>
        <app-field-error [control]="form.controls.amount" label="El monto" />
      </div>
      <label>Frecuencia
        <select formControlName="frequency">
          <option value="MONTHLY">Mensual</option>
          <option value="ANNUAL">Anual</option>
        </select>
      </label>
      <div class="field">
        <label>Fecha de renovación <input type="date" formControlName="renewal_date" /></label>
        <app-field-error [control]="form.controls.renewal_date" label="La fecha de renovación" />
      </div>
      <div class="field">
        <label>Cobra desde (mes) <input type="month" formControlName="start_period" /></label>
        <app-field-error [control]="form.controls.start_period" label="El mes de inicio" />
      </div>
      <div class="actions"><button type="submit" [disabled]="saving()">Agregar suscripción</button></div>
    </form>

    <h2>Activas en el período</h2>
    <app-period-selector [(period)]="period" />
    <table>
      <thead><tr><th>Nombre</th><th>Frecuencia</th><th>Próximo cobro</th><th>Monto</th><th>Equiv. mensual</th><th></th></tr></thead>
      <tbody>
        @for (s of active(); track s.id) {
          <tr>
            <td>{{ s.name }}</td>
            <td>{{ s.frequency === 'MONTHLY' ? 'Mensual' : 'Anual' }}</td>
            <td>{{ chargeDate(s) }}</td>
            <td>{{ s.amount | money }}</td>
            <td>{{ monthly(s) | money }}</td>
            <td class="row-actions">
              @if (s.end_period) {
                <span class="badge">Se cobra hasta {{ s.end_period }}</span>
              } @else {
                <button type="button" (click)="deactivate(s)">Dar de baja</button>
              }
            </td>
          </tr>
        } @empty { <tr><td colspan="6">Sin suscripciones activas en este período.</td></tr> }
      </tbody>
    </table>

    <h2>Historial de suscripciones</h2>
    <table>
      <thead><tr><th>Nombre</th><th>Desde</th><th>Hasta</th><th></th></tr></thead>
      <tbody>
        @for (s of all(); track s.id) {
          <tr>
            <td>{{ s.name }}</td><td>{{ s.start_period }}</td><td>{{ s.end_period ?? 'activa' }}</td>
            <td class="row-actions">
              <button type="button" (click)="select(s)">Precios</button>
              @if (s.end_period) { <button type="button" (click)="reactivate(s)">Reactivar</button> }
            </td>
          </tr>
        } @empty { <tr><td colspan="4">Sin suscripciones.</td></tr> }
      </tbody>
    </table>

    @if (selected(); as sel) {
      <h3>Precios de {{ sel.name }}</h3>
      <ul>
        @for (p of prices(); track p.id) { <li>Desde {{ p.effective_period }}: {{ p.amount | money }}</li> }
      </ul>
      <form [formGroup]="priceForm" (ngSubmit)="changePrice(sel)" novalidate>
        <div class="field">
          <label>Nuevo monto <input appMoneyInput formControlName="amount" placeholder="0,00" /></label>
          <app-field-error [control]="priceForm.controls.amount" label="El monto" />
        </div>
        <div class="field">
          <label>Rige desde <input type="month" formControlName="effective_period" /></label>
          <app-field-error [control]="priceForm.controls.effective_period" label="El mes" />
        </div>
        <div class="actions"><button type="submit">Registrar cambio de precio</button></div>
      </form>
    }
  `,
})
export class SubscriptionsComponent {
  private readonly fb = inject(FormBuilder);
  private readonly service = inject(SubscriptionService);
  private readonly notify = inject(NotificationService);

  readonly period = signal(currentPeriod());
  readonly active = signal<SubscriptionWithPrice[]>([]);
  readonly all = signal<Subscription[]>([]);
  readonly selected = signal<Subscription | null>(null);
  readonly prices = signal<SubscriptionPrice[]>([]);
  readonly saving = signal(false);

  readonly form = this.fb.group({
    name: this.fb.nonNullable.control('', [Validators.required, Validators.maxLength(200)]),
    amount: this.fb.control<number | null>(null, [Validators.required, Validators.min(0.01)]),
    frequency: this.fb.nonNullable.control(SubscriptionFrequency.MONTHLY, Validators.required),
    renewal_date: this.fb.nonNullable.control('', Validators.required),
    start_period: this.fb.nonNullable.control('', [Validators.required, Validators.pattern(PERIOD_PATTERN)]),
  });
  readonly priceForm = this.fb.group({
    amount: this.fb.control<number | null>(null, [Validators.required, Validators.min(0.01)]),
    effective_period: this.fb.nonNullable.control('', [Validators.required, Validators.pattern(PERIOD_PATTERN)]),
  });

  constructor() {
    effect(() => {
      void this.loadActive(this.period());
    });
    void this.loadAll();
  }

  monthly(s: SubscriptionWithPrice) { return monthlyEquivalent(s.amount, s.frequency); }

  /** Charge date for the visible period (requirement 4.2). */
  chargeDate(s: SubscriptionWithPrice) { return formatDate(chargeDateFor(s, this.period())); }

  private async loadActive(period: string) {
    try { this.active.set(await this.service.getActiveSubscriptions(period)); }
    catch (e) { this.notify.fromError(e, 'No se pudieron cargar las suscripciones.'); }
  }

  private async loadAll() {
    try { this.all.set(await this.service.getAllSubscriptions()); }
    catch (e) { this.notify.fromError(e, 'No se pudo cargar el historial.'); }
  }

  private async refresh() {
    await Promise.all([this.loadActive(this.period()), this.loadAll()]);
  }

  async create() {
    this.form.markAllAsTouched();
    if (this.form.invalid) return;
    this.saving.set(true);
    try {
      await this.service.createSubscription(this.form.getRawValue() as SubscriptionDTO);
      this.notify.success('Suscripción creada.');
      this.form.reset({ name: '', amount: null, frequency: SubscriptionFrequency.MONTHLY, renewal_date: '', start_period: '' });
      await this.refresh();
    } catch (e) {
      this.notify.fromError(e, 'No se pudo crear la suscripción.');
    } finally {
      this.saving.set(false);
    }
  }

  /** Charged up to the visible period; keeps the periods already charged (requirement 4.8). */
  async deactivate(s: SubscriptionWithPrice) {
    if (s.end_period) return; // already deactivated (requirement 4.9)
    try {
      await this.service.setSubscriptionActive(s.id, false, this.period());
      this.notify.success(`${s.name} se cobra hasta ${this.period()}.`);
    } catch (e) {
      this.notify.fromError(e, 'No se pudo dar de baja la suscripción.');
    }
    await this.refresh();
  }

  async reactivate(s: Subscription) {
    try {
      await this.service.setSubscriptionActive(s.id, true);
      this.notify.success(`${s.name} reactivada.`);
      await this.refresh();
    } catch (e) {
      this.notify.fromError(e, 'No se pudo reactivar la suscripción.');
    }
  }

  async select(s: Subscription) {
    this.selected.set(s);
    this.priceForm.reset({ amount: null, effective_period: this.period() });
    try { this.prices.set(await this.service.getPriceHistory(s.id)); }
    catch (e) { this.notify.fromError(e, 'No se pudo cargar el historial de precios.'); }
  }

  async changePrice(s: Subscription) {
    this.priceForm.markAllAsTouched();
    if (this.priceForm.invalid) return;
    const { amount, effective_period } = this.priceForm.getRawValue();
    try {
      await this.service.setSubscriptionPrice(s.id, effective_period, amount as number);
      this.notify.success('Precio registrado.');
      this.prices.set(await this.service.getPriceHistory(s.id));
      await this.loadActive(this.period());
    } catch (e) {
      this.notify.fromError(e, 'No se pudo registrar el precio.');
    }
  }
}
