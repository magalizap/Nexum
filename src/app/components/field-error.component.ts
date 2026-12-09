import { Component, computed, effect, input, signal } from '@angular/core';
import { AbstractControl } from '@angular/forms';

/**
 * Field-specific error message; shown when the field has been touched and is invalid.
 * A control's state (touched, errors) is not a signal, so its events are listened to in order to
 * recompute the message: without this, under OnPush change detection the message would not appear on submit.
 */
@Component({
  selector: 'app-field-error',
  template: `@if (message(); as m) { <small class="field-error" role="alert">{{ m }}</small> }`,
})
export class FieldErrorComponent {
  readonly control = input.required<AbstractControl | null>();
  readonly label = input('Este campo');
  private readonly tick = signal(0);

  constructor() {
    effect((onCleanup) => {
      const sub = this.control()?.events.subscribe(() => this.tick.update((n) => n + 1));
      onCleanup(() => sub?.unsubscribe());
    });
  }

  readonly message = computed<string | null>(() => {
    this.tick();
    const c = this.control();
    if (!c || !c.touched || !c.errors) return null;
    const l = this.label();
    const fem = /^la\s/i.test(l); // grammatical gender agreement (Spanish UI copy): "La fecha es obligatoria", "El monto es obligatorio"
    const o = (m: string, f: string) => (fem ? f : m);
    if (c.errors['required']) return `${l} es ${o('obligatorio', 'obligatoria')}.`;
    if (c.errors['min']) return `${l} debe ser mayor que 0.`;
    if (c.errors['maxlength']) return `${l} es demasiado ${o('largo', 'larga')}.`;
    if (c.errors['pattern']) return `${l} no tiene un formato válido.`;
    return `${l} no es ${o('válido', 'válida')}.`;
  });
}
