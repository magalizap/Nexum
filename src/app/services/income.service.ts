import { Injectable, inject } from '@angular/core';
import { Income, IncomeDTO } from '../models';
import { titheFromIncomes } from '../utils/calculations';
import { periodFromDate, round2 } from '../utils/period';
import { AuthService } from './auth.service';
import { SupabaseService } from './supabase.service';

@Injectable({ providedIn: 'root' })
export class IncomeService {
  private readonly client = inject(SupabaseService).client;
  private readonly auth = inject(AuthService);

  async createIncome(income: IncomeDTO): Promise<Income> {
    const user_id = await this.auth.requireUserId();
    const { data, error } = await this.client
      .from('incomes')
      .insert([{ ...income, user_id, period: periodFromDate(income.date) }])
      .select()
      .single();
    if (error) throw error;
    return data as Income;
  }

  async updateIncome(incomeId: string, income: IncomeDTO): Promise<Income> {
    const { data, error } = await this.client
      .from('incomes')
      .update({ ...income, period: periodFromDate(income.date) })
      .eq('id', incomeId)
      .select()
      .single();
    if (error) throw error;
    return data as Income;
  }

  async deleteIncome(incomeId: string): Promise<void> {
    const { error } = await this.client.from('incomes').delete().eq('id', incomeId);
    if (error) throw error;
  }

  /** Without period returns the whole history (requirement 2.7). */
  async getIncomesByPeriod(period?: string): Promise<Income[]> {
    let q = this.client.from('incomes').select('*').order('date', { ascending: false });
    if (period) q = q.eq('period', period);
    const { data, error } = await q;
    if (error) throw error;
    return data as Income[];
  }

  async getTotalIncome(period: string): Promise<number> {
    const incomes = await this.getIncomesByPeriod(period);
    return round2(incomes.reduce((s, i) => s + Number(i.amount), 0));
  }

  async calculateTithe(period: string): Promise<number> {
    return titheFromIncomes(await this.getIncomesByPeriod(period));
  }

}
