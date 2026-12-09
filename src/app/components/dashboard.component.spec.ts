import { TestBed } from '@angular/core/testing';
import { DashboardService } from '../services/dashboard.service';
import { DashboardComponent } from './dashboard.component';

describe('DashboardComponent (7.1-7.7)', () => {
  it('shows the seven summary values', async () => {
    const summary = {
      totalIncome: 1000, totalFixedExpenses: 200, totalSubscriptions: 50, tithe: 100,
      monthlyBudget: 300, investmentAllocation: 150, remainingBalance: 200,
    };
    const getDashboardSummary = vi.fn().mockResolvedValue(summary);
    const getTrend = vi.fn(async (period: string) => [{ period, summary }]);
    TestBed.configureTestingModule({
      imports: [DashboardComponent],
      providers: [{ provide: DashboardService, useValue: { getDashboardSummary, getTrend } }],
    });
    const fixture = TestBed.createComponent(DashboardComponent);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
    const titles = [...fixture.nativeElement.querySelectorAll('.card h3')].map((e) => (e as HTMLElement).textContent);
    expect(titles).toEqual([
      'Ingresos', 'Gastos fijos', 'Suscripciones', 'Diezmo', 'Presupuesto mensual', 'Inversión', 'Balance restante',
    ]);
    expect(getTrend).toHaveBeenCalled();
    expect(fixture.nativeElement.querySelector('app-trend-chart svg')).not.toBeNull();
  });
});
