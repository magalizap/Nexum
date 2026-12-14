import { TestBed } from '@angular/core/testing';
import { AuthService } from './auth.service';
import { SupabaseService } from './supabase.service';

describe('AuthService (1.1-1.5)', () => {
  let auth: Record<string, ReturnType<typeof vi.fn>>;
  let service: AuthService;

  beforeEach(() => {
    auth = {
      onAuthStateChange: vi.fn(),
      signInWithPassword: vi.fn(),
      signUp: vi.fn(),
      signOut: vi.fn(),
      getSession: vi.fn(),
    };
    TestBed.configureTestingModule({ providers: [{ provide: SupabaseService, useValue: { client: { auth } } }] });
    service = TestBed.inject(AuthService);
  });

  it('signIn returns the user with valid credentials', async () => {
    auth['signInWithPassword'].mockResolvedValue({ data: { user: { id: 'u1' } }, error: null });
    expect((await service.signIn('a@b.com', 'x')).id).toBe('u1');
  });

  it('signIn throws with invalid credentials', async () => {
    auth['signInWithPassword'].mockResolvedValue({ data: {}, error: new Error('Invalid login credentials') });
    await expect(service.signIn('a@b.com', 'mal')).rejects.toThrow();
  });

  it('signUp and signOut propagate errors', async () => {
    auth['signUp'].mockResolvedValue({ error: new Error('x') });
    auth['signOut'].mockResolvedValue({ error: new Error('y') });
    await expect(service.signUp('a@b.com', 'x')).rejects.toThrow();
    await expect(service.signOut()).rejects.toThrow();
  });

  it('requireUserId fails without a session', async () => {
    auth['getSession'].mockResolvedValue({ data: { session: null }, error: null });
    await expect(service.requireUserId()).rejects.toThrow('No active session');
  });

  it('forwards session changes as the current user', async () => {
    const cb = auth['onAuthStateChange'].mock.calls[0][0];
    let current: unknown = 'none';
    service.getCurrentUser().subscribe((u) => (current = u));
    cb('SIGNED_IN', { user: { id: 'u2' } });
    expect(current).toEqual({ id: 'u2' });
    cb('SIGNED_OUT', null);
    expect(current).toBeNull();
  });
});
