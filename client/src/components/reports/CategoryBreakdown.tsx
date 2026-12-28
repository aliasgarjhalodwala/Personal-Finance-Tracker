import React from 'react';
import { CategoryIcon } from '../ui/CategoryIcon';
import { useCurrency } from '../../context/CurrencyContext';

interface CategoryBreakdownProps {
  categories: {
    categoryId: string;
    categoryName: string;
    icon: string;
    color: string;
    amount: number;
    percentage: number;
  }[];
}

export const CategoryBreakdown: React.FC<CategoryBreakdownProps> = ({ categories }) => {
  const { format } = useCurrency();

  if (categories.length === 0) {
    return <div className="empty-note">No spending recorded for this period.</div>;
  }

  return (
    <div className="breakdown-list">
      {categories.map((cat) => (
        <div key={cat.categoryId} className="breakdown-row">
          <div className="breakdown-head">
            <div className="breakdown-name">
              <CategoryIcon icon={cat.icon} name={cat.categoryName} color={cat.color} size={15} />
              <span>{cat.categoryName}</span>
            </div>
            <div className="breakdown-values">
              <span className="breakdown-amount">{format(cat.amount)}</span>
              <span className="breakdown-pct">{cat.percentage}%</span>
            </div>
          </div>

          <div className="breakdown-track">
            <div
              className="breakdown-fill"
              style={{
                width: `${Math.min(cat.percentage, 100)}%`,
                backgroundColor: cat.color || 'var(--primary)'
              }}
            />
          </div>
        </div>
      ))}
    </div>
  );
};
