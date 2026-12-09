import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { MoneyInputDirective, parseMoneyInput, sanitizeMoneyText } from './money-input.directive';

@Component({
  imports: [ReactiveFormsModule, MoneyInputDirective],
  template: `<input appMoneyInput [formControl]="ctrl" placeholder="0,00" />`,
})
class HostComponent { ctrl = new FormControl<number | null>(null); }

function setup() {
  const f = TestBed.createComponent(HostComponent);
  f.detectChanges();
  const input = f.nativeElement.querySelector('input') as HTMLInputElement;
  return { f, input, ctrl: f.componentInstance.ctrl };
}
const typeKey = (input: HTMLInputElement, data: string) => {
  const e = new InputEvent('beforeinput', { data, inputType: 'insertText', cancelable: true, bubbles: true });
  input.dispatchEvent(e);
  if (!e.defaultPrevented) { input.value += data; input.dispatchEvent(new Event('input')); }
  return e.defaultPrevented;
};

describe('es-AR amount input', () => {
  it('parses the Argentine format', () => {
    expect(parseMoneyInput('2.490.000,00')).toBe(2_490_000);
    expect(parseMoneyInput('1500,5')).toBe(1500.5);
    expect(parseMoneyInput('$ 30.000')).toBe(30_000);
    expect(parseMoneyInput('abc')).toBeNull();
    expect(parseMoneyInput('')).toBeNull();
    expect(parseMoneyInput('-5')).toBeNull();
  });

  it('sanitizes: only digits, dots and one comma', () => {
    expect(sanitizeMoneyText('1a2b,3,4$')).toBe('12,34');
    expect(sanitizeMoneyText('-1.000e5')).toBe('1.0005');
  });

  it('starts empty (placeholder visible) and shows 2.490.000,00 when given 2490000', () => {
    const { input, ctrl } = setup();
    expect(input.value).toBe('');
    expect(input.placeholder).toBe('0,00');
    ctrl.setValue(2490000);
    expect(input.value).toBe('2.490.000,00');
  });

  it('blocks letters and symbols when typing, but allows digits and one comma', () => {
    const { input, ctrl } = setup();
    expect(typeKey(input, 'a')).toBe(true);
    expect(typeKey(input, '-')).toBe(true);
    expect(typeKey(input, '5')).toBe(false);
    expect(typeKey(input, ',')).toBe(false);
    expect(typeKey(input, ',')).toBe(true); // second comma
    expect(typeKey(input, '5')).toBe(false);
    expect(input.value).toBe('5,5');
    expect(ctrl.value).toBe(5.5);
  });

  it('cleans pasted text', () => {
    const { input, ctrl } = setup();
    const e = new Event('paste', { cancelable: true }) as ClipboardEvent;
    Object.defineProperty(e, 'clipboardData', { value: { getData: () => '$ 1.234,50 ARS' } });
    input.dispatchEvent(e);
    expect(e.defaultPrevented).toBe(true);
    expect(ctrl.value).toBe(1234.5);
  });

  it('selects everything on focus so the previous value is replaced when typing', () => {
    const { input, ctrl } = setup();
    ctrl.setValue(1500);
    input.focus();
    expect(input.selectionStart).toBe(0);
    expect(input.selectionEnd).toBe(input.value.length);
  });

  it('formats on blur', () => {
    const { input, ctrl } = setup();
    input.value = '1234,5';
    input.dispatchEvent(new Event('input'));
    expect(ctrl.value).toBe(1234.5);
    input.dispatchEvent(new Event('blur'));
    expect(input.value).toBe('1.234,50');
  });
});
