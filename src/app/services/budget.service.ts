import { Injectable, inject } from '@angular/core';
import { Budget, BudgetChange, BudgetDTO } from '../models';
import { AuthService } from './auth.service';
import { SupabaseService } from './supabase.service';

@Injectable({ providedIn: 'root' })
export class BudgetService {
  private readonly client = inject(SupabaseService).client;
  private readonly auth = inject(AuthService);

  /** Upsert per period; the trigger records the change in budget_changes. */
  async setBudgetAllocation(budget: BudgetDTO): Promise<Budget> {
    const user_id = await this.auth.requireUserId();
    const { data, error } = await this.client
      .from('budgets')
      .upsert({ ...budget, user_id }, { onConflict: 'user_id,period' })
      .select()
      .single();
    if (error) throw error;
    return data as Budget;
  }

  async getBudgetByPeriod(period: string): Promise<Budget | null> {
    const { data, error } = await this.client.from('budgets').select('*').eq('period', period).maybeSingle();
    if (error) throw error;
    return data as Budget | null;
  }

  /** Most recent first. */
  async getBudgetHistory(): Promise<BudgetChange[]> {
    const { data, error } = await this.client
      .from('budget_changes')
      .select('*')
      .order('changed_at', { ascending: false });
    if (error) throw error;
    return data as BudgetChange[];
  }
}
