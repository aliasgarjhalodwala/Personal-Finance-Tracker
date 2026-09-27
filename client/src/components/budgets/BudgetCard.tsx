import React from 'react';
import { Budget } from '../../types';
import { CategoryIcon } from '../ui/CategoryIcon';
import { useCurrency } from '../../context/CurrencyContext';

interface BudgetCardProps {
  budget: Budget;
  onClick?: (b: Budget) => void;
}

export const BudgetCard: React.FC<BudgetCardProps> = ({ budget, onClick }) => {
  const { format } = useCurrency();
  const spent = budget.spent || 0;
  const total = budget.amount || 1;
  const pct = budget.percentage !== undefined ? budget.percentage : Math.round((spent / total) * 100);
  const isOver = pct > 100;
  const isApproaching = pct >= budget.alertThreshold && !isOver;

  // Determine progress bar color based on category and status
  let barColor = budget.category?.color || '#10B981';
  if (isOver) {
    barColor = '#EF4444';
  }

  return (
    <div
      className="card card-interactive"
      onClick={() => onClick && onClick(budget)}
      style={{
        padding: '16px 18px',
        marginBottom: 14,
        cursor: onClick ? 'pointer' : 'default'
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <CategoryIcon
            name={budget.category?.name}
            icon={budget.category?.icon}
            color={budget.category?.color || '#3B82F6'}
          />
          <div>
            <div style={{ fontSize: 15, fontWeight: 700, color: 'var(--text-primary)' }}>
              {budget.category?.name || 'Category'}
            </div>
            <div style={{ fontSize: 13, color: 'var(--text-secondary)', marginTop: 2, fontWeight: 500 }}>
              {format(spent)} <span style={{ color: 'var(--text-muted)' }}>/ {format(total)}</span>
            </div>
          </div>
        </div>

        <div style={{ textAlign: 'right' }}>
          <div
            style={{
              fontSize: 14,
              fontWeight: 800,
              color: isOver ? '#EF4444' : isApproaching ? '#F59E0B' : 'var(--accent-income)'
            }}
          >
            {pct}%
          </div>
        </div>
      </div>

      {/* Progress Bar */}
      <div
        style={{
          width: '100%',
          height: 7,
          backgroundColor: 'var(--bg-input)',
          borderRadius: 4,
          overflow: 'hidden',
          marginBottom: isOver ? 8 : 0
        }}
      >
        <div
          style={{
            height: '100%',
            width: `${Math.min(pct, 100)}%`,
            backgroundColor: barColor,
            borderRadius: 4,
            transition: 'width 0.4s ease-out'
          }}
        />
      </div>

      {/* Over Budget Pill Badge (Screen 6) */}
      {isOver && (
        <div style={{ marginTop: 6, display: 'flex', justifyContent: 'flex-start' }}>
          <span
            style={{
              fontSize: 11,
              fontWeight: 700,
              color: '#EF4444',
              backgroundColor: 'var(--accent-danger-bg)',
              padding: '2px 8px',
              borderRadius: 6
            }}
          >
            Over budget
          </span>
        </div>
      )}
    </div>
  );
};
