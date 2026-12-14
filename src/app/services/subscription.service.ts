import { Injectable, inject } from '@angular/core';
import {
  Subscription,
  SubscriptionDetailsDTO,
  SubscriptionDTO,
  SubscriptionFrequency,
  SubscriptionPrice,
  SubscriptionWithPrice,
} from '../models';
import { isSubscriptionActiveIn, monthlyEquivalent, priceInEffect } from '../utils/calculations';
import { round2 } from '../utils/period';
import { AuthService } from './auth.service';
import { SupabaseService } from './supabase.service';

@Injectable({ providedIn: 'root' })
export class SubscriptionService {
  private readonly client = inject(SupabaseService).client;
  private readonly auth = inject(AuthService);

  /** Subscription and first price in one transaction (SQL function create_subscription). */
  async createSubscription(sub: SubscriptionDTO): Promise<string> {
    const { data, error } = await this.client.rpc('create_subscription', {
      p_name: sub.name,
      p_frequency: sub.frequency,
      p_renewal_date: sub.renewal_date,
      p_start_period: sub.start_period,
      p_amount: sub.amount,
    });
    if (error) throw error;
    return data as string;
  }

  /** General data; does not touch prices. */
  async updateSubscription(id: string, details: Partial<SubscriptionDetailsDTO>): Promise<Subscription> {
    const { data, error } = await this.client.from('subscriptions').update(details).eq('id', id).select().single();
    if (error) throw error;
    return data as Subscription;
  }

  /** All subscriptions, active or not (history, requirement 4.6). */
  async getAllSubscriptions(): Promise<Subscription[]> {
    const { data, error } = await this.client.from('subscriptions').select('*').order('name');
    if (error) throw error;
    return data as Subscription[];
  }

  /** Active in the period, with the price in force in that period. */
  async getActiveSubscriptions(period: string): Promise<SubscriptionWithPrice[]> {
    const [subs, prices] = await Promise.all([
      this.getAllSubscriptions(),
      this.client.from('subscription_prices').select('*').lte('effective_period', period),
    ]);
    if (prices.error) throw prices.error;
    const byId = new Map<string, SubscriptionPrice[]>();
    for (const p of prices.data as SubscriptionPrice[]) {
      byId.set(p.subscription_id, [...(byId.get(p.subscription_id) ?? []), p]);
    }
    const result: SubscriptionWithPrice[] = [];
    for (const s of subs.filter((s) => isSubscriptionActiveIn(s, period))) {
      const amount = priceInEffect(byId.get(s.id) ?? [], period);
      if (amount !== undefined) result.push({ ...s, amount });
    }
    return result;
  }

  calculateMonthlyEquivalent(amount: number, frequency: SubscriptionFrequency): number {
    return monthlyEquivalent(amount, frequency);
  }

  async getTotalSubscriptionCost(period: string): Promise<number> {
    const subs = await this.getActiveSubscriptions(period);
    return round2(subs.reduce((s, x) => s + monthlyEquivalent(x.amount, x.frequency), 0));
  }

  /** Upsert per (subscription, effective period): a change applies from that period on (requirement 4.7). */
  async setSubscriptionPrice(subscriptionId: string, effectivePeriod: string, amount: number): Promise<SubscriptionPrice> {
    const user_id = await this.auth.requireUserId();
    const { data, error } = await this.client
      .from('subscription_prices')
      .upsert(
        { subscription_id: subscriptionId, user_id, effective_period: effectivePeriod, amount },
        { onConflict: 'subscription_id,effective_period' },
      )
      .select()
      .single();
    if (error) throw error;
    return data as SubscriptionPrice;
  }

  async getPriceHistory(subscriptionId: string): Promise<SubscriptionPrice[]> {
    const { data, error } = await this.client
      .from('subscription_prices')
      .select('*')
      .eq('subscription_id', subscriptionId)
      .order('effective_period', { ascending: false });
    if (error) throw error;
    return data as SubscriptionPrice[];
  }

  /** Inactive: sets end_period to the last charged period. Active: clears it (requirement 4.8). */
  async setSubscriptionActive(subscriptionId: string, active: boolean, lastPeriod?: string): Promise<Subscription> {
    if (!active && !lastPeriod) throw new Error('Indicá el último período que se cobra');
    return this.updateEndPeriod(subscriptionId, active ? null : lastPeriod!);
  }

  /** Deactivating only applies if end_period is null: an already deactivated subscription is rejected (requirement 4.9). */
  private async updateEndPeriod(id: string, end_period: string | null): Promise<Subscription> {
    let q = this.client.from('subscriptions').update({ end_period }).eq('id', id);
    if (end_period !== null) q = q.is('end_period', null);
    const { data, error } = await q.select().maybeSingle();
    if (error) throw error;
    if (!data) throw new Error('La suscripción ya está dada de baja.');
    return data as Subscription;
  }
}
