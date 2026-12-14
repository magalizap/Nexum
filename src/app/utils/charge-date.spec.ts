import { chargeDateFor, formatDate } from './charge-date';

describe('charge date per period (4.2)', () => {
  const monthly = { frequency: 'MONTHLY', renewal_date: '2026-11-15' };
  it('monthly ones charge on the same day in the queried month, they do not stay in November', () => {
    expect(chargeDateFor(monthly, '2026-11')).toBe('2026-11-15');
    expect(chargeDateFor(monthly, '2027-01')).toBe('2027-01-15');
    expect(chargeDateFor(monthly, '2027-06')).toBe('2027-06-15');
  });
  it('clamps the day to the last day of the month if the month is shorter', () => {
    expect(chargeDateFor({ frequency: 'MONTHLY', renewal_date: '2026-10-31' }, '2027-02')).toBe('2027-02-28');
    expect(chargeDateFor({ frequency: 'MONTHLY', renewal_date: '2026-10-31' }, '2028-02')).toBe('2028-02-29');
  });
  it('annual ones show their next renewal', () => {
    const annual = { frequency: 'ANNUAL', renewal_date: '2026-11-15' };
    expect(chargeDateFor(annual, '2026-11')).toBe('2026-11-15');
    expect(chargeDateFor(annual, '2027-01')).toBe('2027-11-15');
    expect(chargeDateFor(annual, '2027-11')).toBe('2027-11-15');
    expect(chargeDateFor(annual, '2027-12')).toBe('2028-11-15');
  });
  it('formats DD/MM/YYYY', () => expect(formatDate('2027-01-05')).toBe('05/01/2027'));
});
