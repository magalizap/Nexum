import { Component, inject, signal } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../services/auth.service';

const ICONS: Record<string, string> = {
  dashboard: 'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z',
  income: 'M12 3v18M17 7.5C17 5.6 14.8 4.5 12 4.5S7 5.6 7 7.5 9.2 10.5 12 11s5 1.6 5 3.5-2.2 3-5 3-5-1.1-5-3',
  expenses: 'M3 7h18v12H3zM3 11h18M7 15h3',
  subscriptions: 'M20 12a8 8 0 1 1-3-6.2M20 4v5h-5',
  budget: 'M12 3a9 9 0 1 0 9 9h-9zM15 3.5A9 9 0 0 1 20.5 9H15z',
  history: 'M12 7v5l3 2M3 12a9 9 0 1 0 3-6.7M3 4v5h5',
};

@Component({
  selector: 'app-nav',
  imports: [RouterLink, RouterLinkActive],
  template: `
    <aside class="sidebar">
      <div class="profile">
        <span class="avatar" aria-hidden="true">{{ initial() }}</span>
        <div><strong class="brand">Nexum</strong><small class="email">{{ email() }}</small></div>
      </div>
      <nav aria-label="Principal">
        @for (l of links; track l.path) {
          <a [routerLink]="l.path" routerLinkActive="active">
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path [attr.d]="icons[l.icon]" /></svg>
            <span>{{ l.label }}</span>
          </a>
        }
      </nav>
      <button type="button" class="logout" (click)="logout()">Cerrar sesión</button>
    </aside>
  `,
})
export class NavComponent {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  readonly icons = ICONS;
  readonly links = [
    { path: '/dashboard', label: 'Dashboard', icon: 'dashboard' },
    { path: '/income', label: 'Ingresos', icon: 'income' },
    { path: '/expenses', label: 'Gastos fijos', icon: 'expenses' },
    { path: '/subscriptions', label: 'Suscripciones', icon: 'subscriptions' },
    { path: '/budget', label: 'Presupuesto', icon: 'budget' },
    { path: '/history', label: 'Historial', icon: 'history' },
  ];
  readonly email = signal('');
  readonly initial = signal('N');

  constructor() {
    this.auth.getCurrentUser().subscribe((u) => this.setUser(u?.email));
    void this.auth.getSession().then((s) => this.setUser(s?.user.email));
  }

  private setUser(email?: string | null) {
    if (!email) return;
    this.email.set(email);
    this.initial.set(email[0].toUpperCase());
  }

  async logout() {
    await this.auth.signOut();
    await this.router.navigate(['/login']);
  }
}
