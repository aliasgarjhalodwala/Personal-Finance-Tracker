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
  const remaining = Math.max(0, budget.amount - spent);

  let barColor = budget.category?.color || 'var(--primary)';
  if (isOver) {
    barColor = 'var(--accent-danger)';
  } else if (isApproaching) {
    barColor = 'var(--accent-warning)';
  }

  const toneClass = isOver ? 'over' : isApproaching ? 'warn' : 'good';

  return (
    <div
      className="card card-interactive budget-card"
      onClick={() => onClick && onClick(budget)}
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
      onKeyDown={(e) => {
        if (onClick && (e.key === 'Enter' || e.key === ' ')) {
          e.preventDefault();
          onClick(budget);
        }
      }}
    >
      <div className="budget-card-head">
        <div className="tx-row-main">
          <CategoryIcon
            name={budget.category?.name}
            icon={budget.category?.icon}
            color={budget.category?.color || '#d97757'}
            size={20}
          />
          <div style={{ minWidth: 0 }}>
            <div className="budget-card-title">{budget.category?.name || 'Category'}</div>
            <div className="budget-card-amounts">
              {format(spent)} <span>/ {format(total)}</span>
            </div>
          </div>
        </div>

        <span className={`budget-card-pct ${toneClass}`}>{pct}%</span>
      </div>

      <div className="budget-progress">
        <span style={{ width: `${Math.min(pct, 100)}%`, backgroundColor: barColor }} />
      </div>

      <div className="budget-card-foot">
        {isOver ? (
          <>
            <span className="chip chip-expense">Over budget</span>
            <span>{format(spent - budget.amount)} past limit</span>
          </>
        ) : (
          <>
            <span>{format(remaining)} remaining</span>
            <span>Alert at {budget.alertThreshold}%</span>
          </>
        )}
      </div>
    </div>
  );
};
