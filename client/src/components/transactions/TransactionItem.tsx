import React from 'react';
import { Transaction } from '../../types';
import { CategoryIcon } from '../ui/CategoryIcon';
import { useCurrency } from '../../context/CurrencyContext';

interface TransactionItemProps {
  transaction: Transaction;
  onClick?: (tx: Transaction) => void;
}

export const TransactionItem: React.FC<TransactionItemProps> = ({
  transaction,
  onClick
}) => {
  const { format } = useCurrency();
  const isIncome = transaction.type === 'income';

  return (
    <div
      onClick={() => onClick && onClick(transaction)}
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '12px 0',
        cursor: onClick ? 'pointer' : 'default',
        transition: 'background-color 0.15s ease'
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
        <CategoryIcon
          name={transaction.title}
          icon={transaction.category?.icon}
          color={transaction.category?.color || (isIncome ? '#10B981' : '#64748B')}
        />

        <div>
          <div style={{ fontSize: 15, fontWeight: 700, color: 'var(--text-primary)' }}>
            {transaction.title}
          </div>
          <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 2, display: 'flex', alignItems: 'center', gap: 6 }}>
            <span>{transaction.category?.name || (isIncome ? 'Income' : 'Expense')}</span>
            <span>•</span>
            <span>{transaction.time || '10:42 AM'}</span>
          </div>
        </div>
      </div>

      <div
        style={{
          fontSize: 15,
          fontWeight: 700,
          color: isIncome ? 'var(--accent-income)' : 'var(--text-primary)'
        }}
      >
        {isIncome ? '+' : '-'}{format(transaction.amount)}
      </div>
    </div>
  );
};
