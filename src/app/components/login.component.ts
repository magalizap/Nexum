import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../services/auth.service';

@Component({
  selector: 'app-login',
  imports: [ReactiveFormsModule, RouterLink],
  template: `
    <main class="auth-card">
      <h1>Nexum</h1>
      <form [formGroup]="form" (ngSubmit)="submit()">
        <label>Email <input type="email" formControlName="email" autocomplete="email" /></label>
        @if (form.controls.email.touched && form.controls.email.invalid) {
          <small class="field-error">Ingresá un email válido.</small>
        }
        <label>Contraseña <input type="password" formControlName="password" autocomplete="current-password" /></label>
        @if (form.controls.password.touched && form.controls.password.invalid) {
          <small class="field-error">La contraseña es obligatoria.</small>
        }
        @if (error()) { <p class="form-error" role="alert">{{ error() }}</p> }
        <button type="submit" [disabled]="loading()">Iniciar sesión</button>
      </form>
      <p>¿No tenés cuenta? <a routerLink="/register">Registrate</a></p>
    </main>
  `,
})
export class LoginComponent {
  private readonly fb = inject(FormBuilder);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  readonly loading = signal(false);
  readonly error = signal<string | null>(null);
  readonly form = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', Validators.required],
  });

  async submit() {
    this.form.markAllAsTouched();
    if (this.form.invalid) return;
    this.loading.set(true);
    this.error.set(null);
    try {
      const { email, password } = this.form.getRawValue();
      await this.auth.signIn(email, password);
      await this.router.navigate(['/dashboard']);
    } catch {
      // Generic message: does not reveal whether the email exists (requirement 1.3)
      this.error.set('Email o contraseña incorrectos.');
    } finally {
      this.loading.set(false);
    }
  }
}
