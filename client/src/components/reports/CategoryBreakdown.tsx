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
    return (
      <div style={{ textAlign: 'center', padding: '24px 0', color: 'var(--text-muted)', fontSize: 13 }}>
        No spending recorded for this period.
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {categories.map((cat) => (
        <div key={cat.categoryId}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <CategoryIcon icon={cat.icon} name={cat.categoryName} color={cat.color} size={16} />
              <span style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-primary)' }}>
                {cat.categoryName}
              </span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span style={{ fontSize: 13, color: 'var(--text-secondary)', fontWeight: 500 }}>
                {format(cat.amount)}
              </span>
              <span style={{ fontSize: 14, fontWeight: 700, color: 'var(--text-primary)', minWidth: 32, textAlign: 'right' }}>
                {cat.percentage}%
              </span>
            </div>
          </div>

          {/* Progress Bar (Screen 7) */}
          <div
            style={{
              width: '100%',
              height: 6,
              backgroundColor: 'var(--bg-input)',
              borderRadius: 3,
              overflow: 'hidden'
            }}
          >
            <div
              style={{
                height: '100%',
                width: `${Math.min(cat.percentage, 100)}%`,
                backgroundColor: cat.color || 'var(--primary)',
                borderRadius: 3,
                transition: 'width 0.4s ease'
              }}
            />
          </div>
        </div>
      ))}
    </div>
  );
};
