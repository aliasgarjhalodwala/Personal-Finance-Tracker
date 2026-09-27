import { describe, it, expect } from 'vitest';
import { toMinorUnits, fromMinorUnits, formatCurrency } from '../utils/currency.js';

describe('Financial Minor Units & Arithmetic Integrity', () => {
  it('converts major currency units to minor units (paise) safely without floating point inaccuracies', () => {
    expect(toMinorUnits(180)).toBe(18000);
    expect(toMinorUnits('180.50')).toBe(18050);
    expect(toMinorUnits(0.01)).toBe(1);
    expect(toMinorUnits(42850)).toBe(4285000);
    expect(toMinorUnits(0.1 + 0.2)).toBe(30); // Solves IEEE-754 0.30000000000000004 bug
  });

  it('converts minor units back to major units accurately', () => {
    expect(fromMinorUnits(18000)).toBe(180);
    expect(fromMinorUnits(18050)).toBe(180.5);
    expect(fromMinorUnits(1)).toBe(0.01);
  });

  it('formats currency in Indian numbering system format', () => {
    expect(formatCurrency(4285000, 'INR', '₹')).toBe('₹42,850');
    expect(formatCurrency(18000, 'INR', '₹')).toBe('₹180');
    expect(formatCurrency(10050, 'INR', '₹')).toBe('₹100.50');
    expect(formatCurrency(10000000, 'INR', '₹')).toBe('₹1,00,000');
  });
});
