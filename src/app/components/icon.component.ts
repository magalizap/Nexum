import { Component, input } from '@angular/core';

/** Icons for income types and expense categories (task 21.6). Simple strokes on a 24 viewBox. */
const PATHS: Record<string, string> = {
  SALARY: 'M4 8h16v11H4zM9 8V6a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2M4 13h16',
  RENT: 'M3 11l9-7 9 7M5 10v10h14V10M10 20v-6h4v6',
  THIRTEENTH_SALARY: 'M4 11h16v9H4zM3 7h18v4H3zM12 7v13M12 7C10 3 6 4 8 7M12 7c2-4 6-3 4 0',
  INSURANCE: 'M12 3l7 3v5c0 4.5-3 8-7 10-4-2-7-5.5-7-10V6zM9 12l2 2 4-4',
  MORTGAGE: 'M3 9l9-5 9 5M5 9v9M9 9v9M15 9v9M19 9v9M3 20h18',
  MUNICIPAL_TAX: 'M5 21V7l7-4 7 4v14M9 21v-5h6v5M9 10h.01M15 10h.01M12 10h.01',
  PROPERTY_TAX: 'M7 3h8l4 4v14H7zM15 3v4h4M10 12h6M10 16h6',
};

@Component({
  selector: 'app-icon',
  template: `
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path [attr.d]="path()" />
    </svg>
  `,
  styles: `:host { display: inline-flex; vertical-align: middle; color: var(--brand-dark); margin-right: .4rem; }`,
})
export class IconComponent {
  readonly name = input.required<string>();
  path() { return PATHS[this.name()] ?? PATHS['SALARY']; }
}
