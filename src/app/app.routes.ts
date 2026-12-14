import { Routes } from '@angular/router';
import { authGuard } from './guards/auth.guard';

export const routes: Routes = [
  { path: 'login', loadComponent: () => import('./components/login.component').then((m) => m.LoginComponent) },
  { path: 'register', loadComponent: () => import('./components/register.component').then((m) => m.RegisterComponent) },
  {
    path: '',
    canActivate: [authGuard],
    loadComponent: () => import('./components/shell.component').then((m) => m.ShellComponent),
    children: [
      { path: 'dashboard', loadComponent: () => import('./components/dashboard.component').then((m) => m.DashboardComponent) },
      { path: 'income', loadComponent: () => import('./components/income.component').then((m) => m.IncomeComponent) },
      { path: 'expenses', loadComponent: () => import('./components/fixed-expenses.component').then((m) => m.FixedExpensesComponent) },
      { path: 'subscriptions', loadComponent: () => import('./components/subscriptions.component').then((m) => m.SubscriptionsComponent) },
      { path: 'budget', loadComponent: () => import('./components/budget-allocation.component').then((m) => m.BudgetAllocationComponent) },
      { path: 'history', loadComponent: () => import('./components/historical-view.component').then((m) => m.HistoricalViewComponent) },
      { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
    ],
  },
  { path: '**', redirectTo: '' },
];
