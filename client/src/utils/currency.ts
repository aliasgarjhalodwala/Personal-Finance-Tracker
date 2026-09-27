export function toMinorUnits(amount: number | string): number {
  const num = typeof amount === 'string' ? parseFloat(amount) : amount;
  if (isNaN(num)) return 0;
  return Math.round(num * 100);
}

export function fromMinorUnits(minorUnits: number): number {
  if (typeof minorUnits !== 'number' || isNaN(minorUnits)) return 0;
  return minorUnits / 100;
}

export function formatCurrency(
  minorUnits: number,
  currencyCode: string = 'INR',
  currencySymbol: string = '₹'
): string {
  const major = fromMinorUnits(minorUnits);
  const absMajor = Math.abs(major);
  
  if (currencyCode === 'INR') {
    return `${currencySymbol}${absMajor.toLocaleString('en-IN', {
      minimumFractionDigits: absMajor % 1 === 0 ? 0 : 2,
      maximumFractionDigits: 2
    })}`;
  }

  return `${currencySymbol}${absMajor.toLocaleString('en-US', {
    minimumFractionDigits: absMajor % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2
  })}`;
}
