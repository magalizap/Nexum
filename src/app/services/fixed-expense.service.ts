import { Injectable, inject } from '@angular/core';
import { FixedExpense, FixedExpenseDTO } from '../models';
import { periodFromDate, round2 } from '../utils/period';
import { AuthService } from './auth.service';
import { SupabaseService } from './supabase.service';

@Injectable({ providedIn: 'root' })
export class FixedExpenseService {
  private readonly client = inject(SupabaseService).client;
  private readonly auth = inject(AuthService);

  async createFixedExpense(expense: FixedExpenseDTO): Promise<FixedExpense> {
    const user_id = await this.auth.requireUserId();
    const { data, error } = await this.client
      .from('fixed_expenses')
      .insert([{ ...expense, user_id, period: periodFromDate(expense.payment_date) }])
      .select()
      .single();
    if (error) throw error;
    return data as FixedExpense;
  }

  async updateFixedExpense(expenseId: string, expense: FixedExpenseDTO): Promise<FixedExpense> {
    const { data, error } = await this.client
      .from('fixed_expenses')
      .update({ ...expense, period: periodFromDate(expense.payment_date) })
      .eq('id', expenseId)
      .select()
      .single();
    if (error) throw error;
    return data as FixedExpense;
  }

  async deleteFixedExpense(expenseId: string): Promise<void> {
    const { error } = await this.client.from('fixed_expenses').delete().eq('id', expenseId);
    if (error) throw error;
  }

  /** Without period returns the whole history (requirement 3.7). */
  async getFixedExpensesByPeriod(period?: string): Promise<FixedExpense[]> {
    let q = this.client.from('fixed_expenses').select('*').order('payment_date', { ascending: false });
    if (period) q = q.eq('period', period);
    const { data, error } = await q;
    if (error) throw error;
    return data as FixedExpense[];
  }

  async getTotalFixedExpenses(period: string): Promise<number> {
    const rows = await this.getFixedExpensesByPeriod(period);
    return round2(rows.reduce((s, e) => s + Number(e.amount), 0));
  }

}
