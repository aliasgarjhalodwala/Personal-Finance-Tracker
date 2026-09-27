/**
 * Financial Safe Minor Unit Calculation Utilities
 * Financial amounts are stored internally as integer minor units (paise for INR, cents for USD)
 * to avoid floating-point rounding errors.
 */

export function toMinorUnits(amount: number | string): number {
  const num = typeof amount === 'string' ? parseFloat(amount) : amount;
  if (isNaN(num)) {
    throw new Error('Invalid financial amount');
  }
  return Math.round(num * 100);
}

export function fromMinorUnits(minorUnits: number): number {
  if (typeof minorUnits !== 'number' || isNaN(minorUnits)) {
    return 0;
  }
  return minorUnits / 100;
}

export function formatCurrency(
  minorUnits: number,
  currencyCode: string = 'INR',
  currencySymbol: string = '₹'
): string {
  const major = fromMinorUnits(minorUnits);
  
  if (currencyCode === 'INR') {
    // Indian numbering format: 42,850.00 or 1,42,850
    const parts = major.toLocaleString('en-IN', {
      minimumFractionDigits: major % 1 === 0 ? 0 : 2,
      maximumFractionDigits: 2
    });
    return `${currencySymbol}${parts}`;
  }

  return `${currencySymbol}${major.toLocaleString('en-US', {
    minimumFractionDigits: major % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2
  })}`;
}
