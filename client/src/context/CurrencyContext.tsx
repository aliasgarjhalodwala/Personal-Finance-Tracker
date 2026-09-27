import React, { createContext, useContext } from 'react';

interface CurrencyContextType {
  currencyCode: string;
  currencySymbol: string;
  format: (minorUnits: number, options?: { showSign?: boolean; forceDecimals?: boolean }) => string;
  fromMinor: (minorUnits: number) => number;
  toMinor: (majorUnits: number | string) => number;
}

const CurrencyContext = createContext<CurrencyContextType | undefined>(undefined);

export const CurrencyProvider: React.FC<{
  currencyCode?: string;
  currencySymbol?: string;
  children: React.ReactNode;
}> = ({ currencyCode = 'INR', currencySymbol = '₹', children }) => {
  const fromMinor = (minorUnits: number): number => {
    if (typeof minorUnits !== 'number' || isNaN(minorUnits)) return 0;
    return minorUnits / 100;
  };

  const toMinor = (amount: number | string): number => {
    const num = typeof amount === 'string' ? parseFloat(amount) : amount;
    if (isNaN(num)) return 0;
    return Math.round(num * 100);
  };

  const format = (
    minorUnits: number,
    options: { showSign?: boolean; forceDecimals?: boolean } = {}
  ): string => {
    const major = fromMinor(minorUnits);
    const absMajor = Math.abs(major);
    const isNegative = minorUnits < 0;

    let formattedNumber = '';
    if (currencyCode === 'INR') {
      formattedNumber = absMajor.toLocaleString('en-IN', {
        minimumFractionDigits: options.forceDecimals ? 2 : (absMajor % 1 === 0 ? 0 : 2),
        maximumFractionDigits: 2
      });
    } else {
      formattedNumber = absMajor.toLocaleString('en-US', {
        minimumFractionDigits: options.forceDecimals ? 2 : (absMajor % 1 === 0 ? 0 : 2),
        maximumFractionDigits: 2
      });
    }

    let sign = '';
    if (options.showSign) {
      sign = isNegative ? '-' : '+';
    } else if (isNegative) {
      sign = '-';
    }

    return `${sign}${currencySymbol}${formattedNumber}`;
  };

  return (
    <CurrencyContext.Provider
      value={{
        currencyCode,
        currencySymbol,
        format,
        fromMinor,
        toMinor
      }}
    >
      {children}
    </CurrencyContext.Provider>
  );
};

export const useCurrency = () => {
  const context = useContext(CurrencyContext);
  if (!context) {
    throw new Error('useCurrency must be used within a CurrencyProvider');
  }
  return context;
};
