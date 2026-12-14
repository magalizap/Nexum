import { TestBed } from '@angular/core/testing';
import { FixedExpenseService } from '../services/fixed-expense.service';
import { IncomeService } from '../services/income.service';
import { SubscriptionService } from '../services/subscription.service';
import { FixedExpensesComponent } from './fixed-expenses.component';
import { IncomeComponent } from './income.component';
import { SubscriptionsComponent } from './subscriptions.component';

const salary = { id: 'i1', type: 'SALARY', amount: 1000000, date: '2026-12-05', period: '2026-12', description: 'Sueldo' };
const flush = async (f: { detectChanges(): void; whenStable(): Promise<unknown> }) => {
  f.detectChanges();
  await f.whenStable();
  await new Promise((r) => setTimeout(r)); // lets pending component promises run
  f.detectChanges();
};
const click = (root: HTMLElement, text: string) => (Array.from(root.querySelectorAll('button')).find((b) => b.textContent?.trim() === text) as HTMLButtonElement).click();

describe('corrections after manual testing (task 28)', () => {
  it('income: delete asks for confirmation and only deletes once confirmed (2.8)', async () => {
    const deleteIncome = vi.fn().mockResolvedValue(undefined);
    const getIncomesByPeriod = vi.fn().mockResolvedValueOnce([salary]).mockResolvedValue([]);
    TestBed.configureTestingModule({ imports: [IncomeComponent], providers: [{ provide: IncomeService, useValue: { getIncomesByPeriod, deleteIncome } }] });
    const f = TestBed.createComponent(IncomeComponent);
    await flush(f);
    const el: HTMLElement = f.nativeElement;
    click(el, 'Eliminar');
    f.detectChanges();
    expect(deleteIncome).not.toHaveBeenCalled();
    click(el, 'No');
    f.detectChanges();
    expect(deleteIncome).not.toHaveBeenCalled();
    click(el, 'Eliminar');
    f.detectChanges();
    click(el, 'Sí, eliminar');
    await flush(f);
    expect(deleteIncome).toHaveBeenCalledWith('i1');
    expect(el.textContent).toContain('Sin ingresos.');
  });

  it('income: the amount starts empty and shows specific messages', async () => {
    TestBed.configureTestingModule({ imports: [IncomeComponent], providers: [{ provide: IncomeService, useValue: { getIncomesByPeriod: async () => [] } }] });
    const f = TestBed.createComponent(IncomeComponent);
    await flush(f);
    const el: HTMLElement = f.nativeElement;
    const amount = el.querySelector('input[formControlName=amount]') as HTMLInputElement;
    expect(amount.value).toBe('');
    expect(amount.placeholder).toBe('0,00');
    await f.componentInstance.save();
    f.detectChanges();
    expect(el.textContent).toContain('El monto es obligatorio.');
    expect(el.textContent).toContain('La fecha es obligatoria.');
    f.componentInstance.form.controls.amount.setValue(0);
    f.detectChanges();
    expect(el.textContent).toContain('El monto debe ser mayor que 0.');
  });

  it('fixed expenses: the form only has category, amount and payment date (3.1)', async () => {
    TestBed.configureTestingModule({ imports: [FixedExpensesComponent], providers: [{ provide: FixedExpenseService, useValue: { getFixedExpensesByPeriod: async () => [] } }] });
    const f = TestBed.createComponent(FixedExpensesComponent);
    await flush(f);
    expect(Object.keys(f.componentInstance.form.controls)).toEqual(['category', 'amount', 'payment_date']);
    expect(f.nativeElement.querySelectorAll('form select, form input')).toHaveLength(3);
  });

  describe('subscriptions', () => {
    const base = { frequency: 'MONTHLY', start_period: '2026-11', amount: 30000, user_id: 'u' };
    const subs = [
      { ...base, id: 'a', name: 'Netflix', renewal_date: '2026-11-15', end_period: null },
      { ...base, id: 'b', name: 'Gimnasio', renewal_date: '2026-11-03', end_period: '2026-12' },
    ];
    function setup() {
      const service = { getActiveSubscriptions: vi.fn().mockResolvedValue(subs), getAllSubscriptions: vi.fn().mockResolvedValue(subs), setSubscriptionActive: vi.fn().mockResolvedValue({}) };
      TestBed.configureTestingModule({ imports: [SubscriptionsComponent], providers: [{ provide: SubscriptionService, useValue: service }] });
      return { service, f: TestBed.createComponent(SubscriptionsComponent) };
    }

    it('an already deactivated subscription does not offer "Dar de baja" (4.9)', async () => {
      const { f } = setup();
      await flush(f);
      const rows = Array.from((f.nativeElement as HTMLElement).querySelectorAll('table')[0].querySelectorAll('tbody tr'));
      const gym = rows.find((r) => r.textContent?.includes('Gimnasio'))!;
      const netflix = rows.find((r) => r.textContent?.includes('Netflix'))!;
      expect(gym.textContent).toContain('Se cobra hasta 2026-12');
      expect(gym.querySelector('button')).toBeNull();
      expect(netflix.textContent).toContain('Dar de baja');
    });

    it('deactivate ignores a subscription that already has end_period', async () => {
      const { f, service } = setup();
      await flush(f);
      await f.componentInstance.deactivate(subs[1] as never);
      expect(service.setSubscriptionActive).not.toHaveBeenCalled();
    });

    it('the charge date follows the visible period, not the original renewal (4.2)', async () => {
      const { f } = setup();
      await flush(f);
      const cell = (f.nativeElement as HTMLElement).querySelectorAll('table')[0].querySelector('tbody tr td:nth-child(3)')!;
      expect(cell.textContent).toBe('15/' + f.componentInstance.period().slice(5, 7) + '/' + f.componentInstance.period().slice(0, 4));
      f.componentInstance.period.set('2027-01');
      await flush(f);
      expect((f.nativeElement as HTMLElement).querySelectorAll('table')[0].querySelector('tbody tr td:nth-child(3)')!.textContent).toBe('15/01/2027');
    });
  });
});
