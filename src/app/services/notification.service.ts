import { Injectable, signal } from '@angular/core';

export interface Toast {
  id: number;
  kind: 'success' | 'error' | 'info';
  message: string;
}

@Injectable({ providedIn: 'root' })
export class NotificationService {
  readonly toasts = signal<Toast[]>([]);
  private nextId = 1;

  success(message: string) { this.push('success', message); }
  info(message: string) { this.push('info', message); }
  error(message: string) { this.push('error', message); }

  /** Turns any error into a readable message (RLS, network) and shows it. */
  fromError(err: unknown, fallback = 'Ocurrió un error inesperado') {
    this.error(errorMessage(err, fallback));
  }

  dismiss(id: number) {
    this.toasts.update((t) => t.filter((x) => x.id !== id));
  }

  private push(kind: Toast['kind'], message: string) {
    const id = this.nextId++;
    this.toasts.update((t) => [...t, { id, kind, message }]);
    setTimeout(() => this.dismiss(id), 5000);
  }
}

/** User-facing messages (Spanish UI copy) for Supabase errors (tasks 22.1, 22.4, 22.5). No internal details. */
export function errorMessage(err: unknown, fallback = 'Ocurrió un error inesperado'): string {
  const e = err as { code?: string; message?: string; status?: number } | null;
  if (!e) return fallback;
  if (e.code === '42501' || e.code === 'PGRST301' || e.status === 403) return 'No tenés permiso para realizar esta acción.';
  if (e.code === '23505') return 'Ya existe un registro con esos datos.';
  if (e.code === '23514') return 'Algún valor no cumple las reglas de validación.';
  if (e.status === 401) return 'Tu sesión expiró. Iniciá sesión nuevamente.';
  if (typeof e.message === 'string' && /fetch|network/i.test(e.message)) return 'Sin conexión con el servidor.';
  if (typeof e.message === 'string' && e.message && !e.code) return e.message;
  return fallback;
}
