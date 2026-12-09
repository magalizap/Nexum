import { Directive, ElementRef, HostListener, forwardRef, inject } from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';

const fmt = new Intl.NumberFormat('es-AR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

/** "2.490.000,50" (es-AR) -> 2490000.5. Returns null if it is not a valid number. */
export function parseMoneyInput(text: string): number | null {
  const s = text.trim().replace(/\s|\$/g, '').replace(/\./g, '').replace(',', '.');
  if (s === '' || !/^\d*\.?\d+$|^\d+\.$/.test(s)) return null;
  const n = Number(s);
  return Number.isFinite(n) ? n : null;
}

/** Keeps only digits, dots (thousands) and at most one comma (decimal). */
export function sanitizeMoneyText(text: string): string {
  const clean = text.replace(/[^\d.,]/g, '');
  const i = clean.indexOf(',');
  return i === -1 ? clean : clean.slice(0, i + 1) + clean.slice(i + 1).replace(/,/g, '');
}

/**
 * Amount input in es-AR format: blocks non-numeric characters (typing and pasting), selects
 * everything on focus and shows 2.490.000,00 on blur. The form receives a number (or null).
 */
@Directive({
  selector: 'input[appMoneyInput]',
  providers: [{ provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => MoneyInputDirective), multi: true }],
  host: { type: 'text', inputmode: 'decimal', autocomplete: 'off' },
})
export class MoneyInputDirective implements ControlValueAccessor {
  private readonly el = inject<ElementRef<HTMLInputElement>>(ElementRef).nativeElement;
  private onChange: (v: number | null) => void = () => {};
  private onTouched: () => void = () => {};
  private justFocused = false;

  writeValue(value: number | string | null): void {
    const n = value === null || value === '' ? null : Number(value);
    this.el.value = n === null || !Number.isFinite(n) ? '' : fmt.format(n);
  }
  registerOnChange(fn: (v: number | null) => void) { this.onChange = fn; }
  registerOnTouched(fn: () => void) { this.onTouched = fn; }
  setDisabledState(disabled: boolean) { this.el.disabled = disabled; }

  /** Blocks anything non-numeric before it enters the field. */
  @HostListener('beforeinput', ['$event']) onBeforeInput(e: InputEvent) {
    if (!e.inputType.startsWith('insert') || e.inputType === 'insertFromPaste' || !e.data) return;
    const allowed = sanitizeMoneyText(e.data);
    const hasComma = this.el.value.includes(',') && !this.selectionCoversComma();
    if (allowed !== e.data || (hasComma && e.data.includes(','))) e.preventDefault();
  }

  @HostListener('paste', ['$event']) onPaste(e: ClipboardEvent) {
    e.preventDefault();
    const text = sanitizeMoneyText(e.clipboardData?.getData('text') ?? '');
    this.el.setRangeText(text, this.el.selectionStart ?? 0, this.el.selectionEnd ?? 0, 'end');
    this.el.value = sanitizeMoneyText(this.el.value);
    this.emit();
  }

  @HostListener('input') onInput() {
    const clean = sanitizeMoneyText(this.el.value);
    if (clean !== this.el.value) this.el.value = clean; // safety net (mobile keyboards)
    this.emit();
  }

  @HostListener('focus') onFocus() {
    this.justFocused = true;
    this.el.select();
  }

  /** Prevents the mouseup of the same click from deselecting the text that was just selected. */
  @HostListener('mouseup', ['$event']) onMouseUp(e: MouseEvent) {
    if (this.justFocused) e.preventDefault();
    this.justFocused = false;
  }

  @HostListener('blur') onBlur() {
    this.justFocused = false;
    const n = parseMoneyInput(this.el.value);
    if (n !== null) this.el.value = fmt.format(n);
    this.onTouched();
  }

  private emit() {
    this.onChange(parseMoneyInput(this.el.value));
  }

  private selectionCoversComma(): boolean {
    const { selectionStart: s, selectionEnd: e, value } = this.el;
    return s !== null && e !== null && value.slice(s, e).includes(',');
  }
}
