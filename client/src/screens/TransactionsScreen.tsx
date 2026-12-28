import React, { useState } from 'react';
import { Search, Plus } from 'lucide-react';
import { Transaction } from '../types';
import { useCurrency } from '../context/CurrencyContext';
import { CategoryIcon } from '../components/ui/CategoryIcon';
import { formatDateLabel, getCurrentTimeString } from '../utils/date';
import { EmptyState } from '../components/layout/EmptyState';

interface TransactionsScreenProps {
  transactions: Transaction[];
  onSelectTransaction: (tx: Transaction) => void;
  onOpenSearch: () => void;
  onAddNew: () => void;
  isLoading?: boolean;
}

export const TransactionsScreen: React.FC<TransactionsScreenProps> = ({
  transactions,
  onSelectTransaction,
  onAddNew,
  isLoading
}) => {
  const { format } = useCurrency();
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState<'all' | 'income' | 'expense'>('all');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState<string>('all');
  const [sortOrder, setSortOrder] = useState<'newest' | 'oldest' | 'highest' | 'lowest'>('newest');

  const categoryNames = Array.from(new Set(transactions.map(t => t.category?.name).filter(Boolean))) as string[];
  const paymentMethods = Array.from(new Set(transactions.map(t => t.paymentMethod).filter(Boolean))) as string[];

  const filtered = transactions.filter((t) => {
    if (filterType !== 'all' && t.type !== filterType) return false;
    if (selectedCategory !== 'all' && t.category?.name !== selectedCategory) return false;
    if (selectedPaymentMethod !== 'all' && t.paymentMethod !== selectedPaymentMethod) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchTitle = t.title.toLowerCase().includes(q);
      const matchCategory = t.category?.name?.toLowerCase().includes(q);
      const matchNotes = t.notes?.toLowerCase().includes(q);
      if (!matchTitle && !matchCategory && !matchNotes) return false;
    }
    return true;
  });

  const sorted = [...filtered].sort((a, b) => {
    if (sortOrder === 'newest') return new Date(b.date).getTime() - new Date(a.date).getTime();
    if (sortOrder === 'oldest') return new Date(a.date).getTime() - new Date(b.date).getTime();
    if (sortOrder === 'highest') return b.amount - a.amount;
    if (sortOrder === 'lowest') return a.amount - b.amount;
    return 0;
  });

  const totalIncomeMinor = sorted.filter(t => t.type === 'income').reduce((acc, t) => acc + t.amount, 0);
  const totalExpenseMinor = sorted.filter(t => t.type === 'expense').reduce((acc, t) => acc + t.amount, 0);

  if (transactions.length === 0 && !isLoading) {
    return (
      <EmptyState
        title="No transactions yet"
        description="Start recording your personal income and expenses."
        buttonText="Add transaction"
        onAction={onAddNew}
      />
    );
  }

  return (
    <div className="page">
      <div className="page-head">
        <div className="page-head-main">
          <div className="eyebrow">Activity</div>
          <h1 className="page-title">Transactions</h1>
          <p className="page-subtitle">
            Every inflow and outflow, neatly organised. {sorted.length} {sorted.length === 1 ? 'entry' : 'entries'} in view.
          </p>
        </div>

        <div className="head-actions">
          <button className="btn-primary btn-sm" onClick={onAddNew}>
            <Plus size={15} strokeWidth={2.5} />
            <span>Add transaction</span>
          </button>
        </div>
      </div>

      <section className="card filter-card">
        <div className="search-field">
          <Search size={15} />
          <input
            type="text"
            placeholder="Search by merchant, note, or category…"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          {searchQuery && (
            <button className="text-link" onClick={() => setSearchQuery('')} style={{ padding: '2px 4px', fontSize: 11.5 }}>
              Clear
            </button>
          )}
        </div>

        <div className="filter-grid">
          <select
            className="select-control"
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            aria-label="Filter by category"
          >
            <option value="all">All categories</option>
            {categoryNames.map(c => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>

          <select
            className="select-control"
            value={selectedPaymentMethod}
            onChange={(e) => setSelectedPaymentMethod(e.target.value)}
            aria-label="Filter by payment method"
          >
            <option value="all">All methods</option>
            {paymentMethods.map(pm => (
              <option key={pm} value={pm}>{pm}</option>
            ))}
          </select>

          <select
            className="select-control"
            value={sortOrder}
            onChange={(e) => setSortOrder(e.target.value as any)}
            aria-label="Sort transactions"
          >
            <option value="newest">Newest first</option>
            <option value="oldest">Oldest first</option>
            <option value="highest">Highest amount</option>
            <option value="lowest">Lowest amount</option>
          </select>
        </div>

        <div className="filter-bottom">
          <div className="filter-pills">
            <button
              className={`pill-btn ${filterType === 'all' ? 'active' : ''}`}
              onClick={() => setFilterType('all')}
            >
              All ({transactions.length})
            </button>
            <button
              className={`pill-btn ${filterType === 'income' ? 'active' : ''}`}
              onClick={() => setFilterType('income')}
            >
              Income
            </button>
            <button
              className={`pill-btn ${filterType === 'expense' ? 'active' : ''}`}
              onClick={() => setFilterType('expense')}
            >
              Expenses
            </button>
          </div>

          <div className="filter-summary">
            <span className="chip chip-income">+{format(totalIncomeMinor)}</span>
            <span className="chip chip-neutral">−{format(totalExpenseMinor)}</span>
          </div>
        </div>
      </section>

      <section className="card section-card tx-list-card" style={{ paddingBottom: 12 }}>
        {sorted.length === 0 ? (
          <div className="empty-note">
            <p style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-primary)' }}>No matching transactions</p>
            <p style={{ fontSize: 12.5, marginTop: 4 }}>Try clearing your search or choosing “All categories”.</p>
          </div>
        ) : (
          <div className="tx-list">
            {sorted.map((tx) => {
              const isIncome = tx.type === 'income';
              return (
                <div
                  key={tx.id}
                  className="tx-row"
                  onClick={() => onSelectTransaction(tx)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onSelectTransaction(tx);
                    }
                  }}
                >
                  <div className="tx-row-main">
                    <CategoryIcon
                      icon={tx.category?.icon}
                      name={tx.title}
                      color={tx.category?.color || (isIncome ? '#3f8f6b' : '#8b8d97')}
                      size={19}
                    />
                    <div style={{ minWidth: 0 }}>
                      <div className="tx-row-title">{tx.title}</div>
                      <div className="tx-row-sub">
                        <span>{tx.category?.name || (isIncome ? 'Income' : 'Expense')}</span>
                        <span className="dot" />
                        <span>{tx.paymentMethod || 'UPI'}</span>
                        <span className="dot" />
                        <span>{formatDateLabel(tx.date)} · {tx.time || getCurrentTimeString()}</span>
                        {tx.notes && (
                          <>
                            <span className="dot" />
                            <span style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>{tx.notes}</span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="tx-row-right">
                    <span className={`tx-row-amount ${isIncome ? 'income' : ''}`}>
                      {isIncome ? '+' : '−'}{format(tx.amount)}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
};
