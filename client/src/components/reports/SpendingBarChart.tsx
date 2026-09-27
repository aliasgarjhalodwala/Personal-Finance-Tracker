import React from 'react';
import { useCurrency } from '../../context/CurrencyContext';

interface SpendingBarChartProps {
  monthlyTrend: { month: string; label: string; expense: number; income: number }[];
  activeMonthKey?: string;
  height?: number;
}

export const SpendingBarChart: React.FC<SpendingBarChartProps> = ({
  monthlyTrend,
  activeMonthKey,
  height = 110
}) => {
  const { format, fromMinor } = useCurrency();

  const maxExpense = Math.max(...monthlyTrend.map((m) => m.expense), 100000); // at least ₹1000

  return (
    <div style={{ width: '100%', marginTop: 8 }}>
      <div
        style={{
          display: 'flex',
          alignItems: 'flex-end',
          justifyContent: 'space-between',
          height,
          padding: '0 4px',
          gap: 8
        }}
      >
        {monthlyTrend.map((item) => {
          const isActive = activeMonthKey ? item.month === activeMonthKey : item === monthlyTrend[monthlyTrend.length - 1];
          const barHeightPercent = Math.max(8, Math.round((item.expense / maxExpense) * 100));

          return (
            <div
              key={item.month}
              style={{
                flex: 1,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                height: '100%',
                justifyContent: 'flex-end',
                cursor: 'pointer'
              }}
              title={`${item.label}: ${format(item.expense)}`}
            >
              <div
                style={{
                  width: '100%',
                  maxWidth: 24,
                  height: `${barHeightPercent}%`,
                  borderRadius: 6,
                  backgroundColor: isActive ? 'var(--primary)' : 'var(--border-color)',
                  opacity: isActive ? 1 : 0.6,
                  transition: 'all 0.3s cubic-bezier(0.16, 1, 0.3, 1)'
                }}
              />
              <span
                style={{
                  fontSize: 11,
                  fontWeight: isActive ? 700 : 500,
                  color: isActive ? 'var(--text-primary)' : 'var(--text-muted)',
                  marginTop: 6
                }}
              >
                {item.label}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};
