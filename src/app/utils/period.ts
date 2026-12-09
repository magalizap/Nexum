/** Financial periods in YYYY-MM format. There is no mandatory first period. */
const PERIOD_RE = /^\d{4}-(0[1-9]|1[0-2])$/;

export function isValidPeriod(period: string): boolean {
  return PERIOD_RE.test(period);
}

/** Period of a YYYY-MM-DD date. */
export function periodFromDate(date: string): string {
  const period = date.slice(0, 7);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !isValidPeriod(period)) {
    throw new Error(`Invalid date: ${date}`);
  }
  return period;
}

export function currentPeriod(now = new Date()): string {
  const m = String(now.getMonth() + 1).padStart(2, '0');
  return `${now.getFullYear()}-${m}`;
}

/** Adds (or subtracts) months to a period. */
export function shiftPeriod(period: string, months: number): string {
  if (!isValidPeriod(period)) throw new Error(`Invalid period: ${period}`);
  const [y, m] = period.split('-').map(Number);
  const index = y * 12 + (m - 1) + months;
  const year = Math.floor(index / 12);
  const month = (index % 12) + 1;
  return `${year}-${String(month).padStart(2, '0')}`;
}

/** Rounds to 2 decimals to avoid floating-point errors in amounts. */
export function round2(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}
