/** Charge date of a subscription for a period (requirement 4.2). */
const pad = (n: number) => String(n).padStart(2, '0');
const daysIn = (year: number, month: number) => new Date(Date.UTC(year, month, 0)).getUTCDate();

/**
 * - Monthly: the same day as `renewal_date` in the queried month (clamped to the last day if the month is shorter).
 * - Annual: the next renewal (month and day of `renewal_date`) falling in the queried period or later.
 * Devuelve YYYY-MM-DD.
 */
export function chargeDateFor(sub: { frequency: string; renewal_date: string }, period: string): string {
  const [y, m] = period.split('-').map(Number);
  const [, rm, rd] = sub.renewal_date.split('-').map(Number);
  if (sub.frequency === 'ANNUAL') {
    const year = rm >= m ? y : y + 1;
    return `${year}-${pad(rm)}-${pad(Math.min(rd, daysIn(year, rm)))}`;
  }
  return `${y}-${pad(m)}-${pad(Math.min(rd, daysIn(y, m)))}`;
}

/** YYYY-MM-DD -> DD/MM/YYYY */
export function formatDate(date: string): string {
  const [y, m, d] = date.split('-');
  return `${d}/${m}/${y}`;
}
