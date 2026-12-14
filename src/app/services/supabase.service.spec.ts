import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { SupabaseService } from './supabase.service';

describe('SupabaseService', () => {
  it('exposes a single client', () => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    const s = TestBed.inject(SupabaseService);
    expect(s.getClient()).toBe(s.client);
  });

  it('insert/update propagate the Supabase error', async () => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    const s = TestBed.inject(SupabaseService);
    const failing = { single: async () => ({ data: null, error: { code: '42501' } }) };
    const builder = { insert: () => ({ select: () => failing }), update: () => ({ eq: () => ({ select: () => failing }) }) };
    (s as unknown as { supabase: unknown }).supabase = { from: () => builder };
    await expect(s.insert('incomes', {})).rejects.toEqual({ code: '42501' });
    await expect(s.update('incomes', 'x', {})).rejects.toEqual({ code: '42501' });
  });
});
