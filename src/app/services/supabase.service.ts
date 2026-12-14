import { Injectable, Injector, inject } from '@angular/core';
import { Router } from '@angular/router';
import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { environment } from '../../environments/environment';
import { NotificationService } from './notification.service';
import { wrapFetchForExpiredSession } from '../utils/session-fetch';

@Injectable({ providedIn: 'root' })
export class SupabaseService {
  private readonly injector = inject(Injector);
  private expiredNotified = false;

  private readonly supabase: SupabaseClient = createClient(
    environment.supabaseUrl,
    environment.supabaseAnonKey,
    {
      auth: { autoRefreshToken: true, persistSession: true, detectSessionInUrl: true },
      global: { fetch: wrapFetchForExpiredSession(() => this.onSessionExpired()) },
    },
  );

  /** Expired session: signs out locally, notifies once and redirects to login. */
  private onSessionExpired() {
    if (this.expiredNotified) return;
    this.expiredNotified = true;
    void this.supabase.auth.signOut({ scope: 'local' }).finally(() => {
      this.injector.get(NotificationService).error('Tu sesión expiró. Iniciá sesión nuevamente.');
      void this.injector.get(Router).navigate(['/login']).then(() => (this.expiredNotified = false));
    });
  }

  getClient(): SupabaseClient {
    return this.supabase;
  }

  get client(): SupabaseClient {
    return this.supabase;
  }

  /** Starting point for queries; RLS filters by user. */
  query(table: string) {
    return this.supabase.from(table);
  }

  async insert<T>(table: string, data: Partial<T>): Promise<T> {
    const { data: row, error } = await this.supabase.from(table).insert([data as never]).select().single();
    if (error) throw error;
    return row as T;
  }

  async update<T>(table: string, id: string, data: Partial<T>): Promise<T> {
    const { data: row, error } = await this.supabase
      .from(table)
      .update(data as never)
      .eq('id', id)
      .select()
      .single();
    if (error) throw error;
    return row as T;
  }

  async delete(table: string, id: string): Promise<void> {
    const { error } = await this.supabase.from(table).delete().eq('id', id);
    if (error) throw error;
  }
}
