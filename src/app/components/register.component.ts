import { Component, inject, signal } from '@angular/core';
import { AbstractControl, FormBuilder, ReactiveFormsModule, ValidationErrors, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { errorMessage } from '../services/notification.service';

function passwordsMatch(group: AbstractControl): ValidationErrors | null {
  return group.get('password')?.value === group.get('confirm')?.value ? null : { mismatch: true };
}

@Component({
  selector: 'app-register',
  imports: [ReactiveFormsModule, RouterLink],
  template: `
    <main class="auth-card">
      <h1>Crear cuenta</h1>
      @if (done()) {
        <p role="status">Te enviamos un email para confirmar tu cuenta. Confirmalo antes de iniciar sesión.</p>
        <a routerLink="/login">Ir a iniciar sesión</a>
      } @else {
        <form [formGroup]="form" (ngSubmit)="submit()">
          <label>Email <input type="email" formControlName="email" autocomplete="email" /></label>
          <label>Contraseña (mín. 8) <input type="password" formControlName="password" autocomplete="new-password" /></label>
          <label>Confirmar contraseña <input type="password" formControlName="confirm" autocomplete="new-password" /></label>
          @if (form.touched && form.hasError('mismatch')) { <small class="field-error">Las contraseñas no coinciden.</small> }
          @if (error()) { <p class="form-error" role="alert">{{ error() }}</p> }
          <button type="submit" [disabled]="loading()">Registrarme</button>
        </form>
        <p>¿Ya tenés cuenta? <a routerLink="/login">Iniciá sesión</a></p>
      }
    </main>
  `,
})
export class RegisterComponent {
  private readonly fb = inject(FormBuilder);
  private readonly auth = inject(AuthService);

  readonly loading = signal(false);
  readonly done = signal(false);
  readonly error = signal<string | null>(null);
  readonly form = this.fb.nonNullable.group(
    {
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(8)]],
      confirm: ['', Validators.required],
    },
    { validators: passwordsMatch },
  );

  async submit() {
    this.form.markAllAsTouched();
    if (this.form.invalid) return;
    this.loading.set(true);
    this.error.set(null);
    try {
      const { email, password } = this.form.getRawValue();
      await this.auth.signUp(email, password);
      this.done.set(true);
    } catch (e) {
      this.error.set(errorMessage(e, 'No se pudo completar el registro.'));
    } finally {
      this.loading.set(false);
    }
  }
}
