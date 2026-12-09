import { Injectable, inject } from '@angular/core';
import { AuthChangeEvent, Session, User } from '@supabase/supabase-js';
import { Observable, ReplaySubject } from 'rxjs';
import { SupabaseService } from './supabase.service';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly auth = inject(SupabaseService).client.auth;
  private readonly user$ = new ReplaySubject<User | null>(1);
  private readonly events$ = new ReplaySubject<AuthChangeEvent>(1);

  constructor() {
    this.auth.onAuthStateChange((event, session) => {
      this.events$.next(event);
      this.user$.next(session?.user ?? null);
    });
  }

  /** The session starts after the email is confirmed (requirement 11.3). */
  async signUp(email: string, password: string): Promise<void> {
    const { error } = await this.auth.signUp({ email, password });
    if (error) throw error;
  }

  async signIn(email: string, password: string): Promise<User> {
    const { data, error } = await this.auth.signInWithPassword({ email, password });
    if (error) throw error;
    return data.user;
  }

  async signOut(): Promise<void> {
    const { error } = await this.auth.signOut();
    if (error) throw error;
  }

  getCurrentUser(): Observable<User | null> {
    return this.user$.asObservable();
  }

  async getSession(): Promise<Session | null> {
    const { data, error } = await this.auth.getSession();
    if (error) throw error;
    return data.session;
  }

  onAuthStateChange(): Observable<AuthChangeEvent> {
    return this.events$.asObservable();
  }

  /** Current user id; throws if there is no session. */
  async requireUserId(): Promise<string> {
    const session = await this.getSession();
    if (!session) throw new Error('No active session');
    return session.user.id;
  }
}
