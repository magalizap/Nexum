import { isValidPeriod, periodFromDate, shiftPeriod } from './period';

describe('YYYY-MM periods', () => {
  it('derives the period from a date', () => expect(periodFromDate('2027-03-15')).toBe('2027-03'));
  it('rejects malformed dates', () => {
    expect(() => periodFromDate('15/03/2027')).toThrow();
    expect(() => periodFromDate('2027-13-01')).toThrow();
  });
  it('validates the format', () => {
    expect(isValidPeriod('2027-01')).toBe(true);
    expect(isValidPeriod('2027-1')).toBe(false);
    expect(isValidPeriod('2027-13')).toBe(false);
  });
  it('navigates between months across the year boundary', () => {
    expect(shiftPeriod('2027-12', 1)).toBe('2028-01');
    expect(shiftPeriod('2027-01', -1)).toBe('2026-12');
    expect(shiftPeriod('2027-05', 0)).toBe('2027-05');
  });
});
