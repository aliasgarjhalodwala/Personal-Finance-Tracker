import React from 'react';
import { Transaction } from '../../types';
import { CategoryIcon } from '../ui/CategoryIcon';
import { useCurrency } from '../../context/CurrencyContext';
import { formatDateLabel, getCurrentTimeString } from '../../utils/date';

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
      className="tx-row"
      onClick={() => onClick && onClick(transaction)}
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
      onKeyDown={(e) => {
        if (onClick && (e.key === 'Enter' || e.key === ' ')) {
          e.preventDefault();
          onClick(transaction);
        }
      }}
    >
      <div className="tx-row-main">
        <CategoryIcon
          name={transaction.title}
          icon={transaction.category?.icon}
          color={transaction.category?.color || (isIncome ? '#3f8f6b' : '#8b8d97')}
          size={18}
        />

        <div style={{ minWidth: 0 }}>
          <div className="tx-row-title">{transaction.title}</div>
          <div className="tx-row-sub">
            <span>{transaction.category?.name || (isIncome ? 'Income' : 'Expense')}</span>
            <span className="dot" />
            <span>{formatDateLabel(transaction.date)} · {transaction.time || getCurrentTimeString()}</span>
          </div>
        </div>
      </div>

      <div className="tx-row-right">
        <span className={`tx-row-amount ${isIncome ? 'income' : ''}`} style={{ minWidth: 84 }}>
          {isIncome ? '+' : '−'}{format(transaction.amount)}
        </span>
      </div>
    </div>
  );
};
