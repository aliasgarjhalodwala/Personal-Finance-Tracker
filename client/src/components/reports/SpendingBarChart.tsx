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
  height = 120
}) => {
  const { format } = useCurrency();
  const maxExpense = Math.max(...monthlyTrend.map((m) => m.expense), 100000);

  return (
    <div className="bar-chart" style={{ height }}>
      {monthlyTrend.map((item) => {
        const isActive = activeMonthKey
          ? item.month === activeMonthKey
          : item === monthlyTrend[monthlyTrend.length - 1];
        const barHeightPercent = Math.max(8, Math.round((item.expense / maxExpense) * 100));

        return (
          <div
            key={item.month}
            className={`bar-col ${isActive ? 'is-active' : ''}`}
            title={`${item.label}: ${format(item.expense)}`}
          >
            <div className="bar-track">
              <div
                className={`bar-fill ${isActive ? 'active' : ''}`}
                style={{ height: `${barHeightPercent}%` }}
              />
            </div>
            <span className="bar-label">{item.label}</span>
          </div>
        );
      })}
    </div>
  );
};
