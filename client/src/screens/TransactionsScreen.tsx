import React, { useState } from 'react';
import {
  Search,
  Plus,
  ArrowUpDown,
  Filter
} from 'lucide-react';
import { Transaction } from '../types';
import { useCurrency } from '../context/CurrencyContext';
import { CategoryIcon } from '../components/ui/CategoryIcon';
import { formatDateLabel } from '../utils/date';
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
  onOpenSearch,
  onAddNew,
  isLoading
}) => {
  const { format } = useCurrency();
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState<'all' | 'income' | 'expense'>('all');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState<string>('all');
  const [sortOrder, setSortOrder] = useState<'newest' | 'oldest' | 'highest' | 'lowest'>('newest');

  // Extract unique categories and payment methods
  const categoryNames = Array.from(new Set(transactions.map(t => t.category?.name).filter(Boolean))) as string[];
  const paymentMethods = Array.from(new Set(transactions.map(t => t.paymentMethod).filter(Boolean))) as string[];

  // Filter and sort transactions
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

  // Calculate net totals
  const totalIncomeMinor = sorted.filter(t => t.type === 'income').reduce((acc, t) => acc + t.amount, 0);
  const totalExpenseMinor = sorted.filter(t => t.type === 'expense').reduce((acc, t) => acc + t.amount, 0);

  if (transactions.length === 0 && !isLoading) {
    return (
      <EmptyState
        title="No transactions yet"
        description="Start recording your personal income and expenses."
        buttonText="Add Transaction"
        onAction={onAddNew}
      />
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      {/* Header & Primary Actions */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h1 style={{ fontSize: 22, fontWeight: 800, margin: 0, color: 'var(--text-primary)' }}>
            Transactions
          </h1>
          <p style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 2 }}>
            Detailed record of income and expenditures
          </p>
        </div>

        <button
          className="btn-primary"
          onClick={onAddNew}
          style={{ height: 38, padding: '0 14px', fontSize: 13 }}
        >
          <Plus size={16} strokeWidth={2.5} />
          <span>Add Transaction</span>
        </button>
      </div>

      {/* Filter & Search Bar Card */}
      <div className="card" style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: 12 }}>
        {/* Search Box */}
        <div
          style={{
            width: '100%',
            height: 40,
            borderRadius: 'var(--radius-md)',
            border: '1px solid var(--border-color)',
            backgroundColor: 'var(--bg-input)',
            display: 'flex',
            alignItems: 'center',
            padding: '0 12px',
            gap: 8
          }}
        >
          <Search size={15} style={{ color: 'var(--text-muted)' }} />
          <input
            type="text"
            placeholder="Search by merchant, note, or category..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{
              flex: 1,
              border: 'none',
              outline: 'none',
              backgroundColor: 'transparent',
              fontSize: 13,
              color: 'var(--text-primary)'
            }}
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', fontSize: 11 }}
            >
              Clear
            </button>
          )}
        </div>

        {/* Filter Dropdowns in Responsive Row */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))', gap: 8 }}>
          {/* Category Filter */}
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            style={{
              height: 36,
              padding: '0 10px',
              borderRadius: 'var(--radius-md)',
              border: '1px solid var(--border-color)',
              backgroundColor: 'var(--bg-input)',
              color: 'var(--text-primary)',
              fontSize: 12,
              fontWeight: 600,
              outline: 'none',
              cursor: 'pointer'
            }}
          >
            <option value="all">All Categories</option>
            {categoryNames.map(c => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>

          {/* Payment Method */}
          <select
            value={selectedPaymentMethod}
            onChange={(e) => setSelectedPaymentMethod(e.target.value)}
            style={{
              height: 36,
              padding: '0 10px',
              borderRadius: 'var(--radius-md)',
              border: '1px solid var(--border-color)',
              backgroundColor: 'var(--bg-input)',
              color: 'var(--text-primary)',
              fontSize: 12,
              fontWeight: 600,
              outline: 'none',
              cursor: 'pointer'
            }}
          >
            <option value="all">All Methods</option>
            {paymentMethods.map(pm => (
              <option key={pm} value={pm}>{pm}</option>
            ))}
          </select>

          {/* Sort Order */}
          <select
            value={sortOrder}
            onChange={(e) => setSortOrder(e.target.value as any)}
            style={{
              height: 36,
              padding: '0 10px',
              borderRadius: 'var(--radius-md)',
              border: '1px solid var(--border-color)',
              backgroundColor: 'var(--bg-input)',
              color: 'var(--text-primary)',
              fontSize: 12,
              fontWeight: 600,
              outline: 'none',
              cursor: 'pointer'
            }}
          >
            <option value="newest">Newest First</option>
            <option value="oldest">Oldest First</option>
            <option value="highest">Highest Amount</option>
            <option value="lowest">Lowest Amount</option>
          </select>
        </div>

        {/* Filter Pills & Summary */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10, paddingTop: 4 }}>
          <div className="filter-pills" style={{ overflowX: 'auto', flexWrap: 'nowrap', maxWidth: '100%', paddingBottom: 2 }}>
            <button
              className={`pill-btn ${filterType === 'all' ? 'active' : ''}`}
              onClick={() => setFilterType('all')}
              style={{ fontSize: 12, padding: '6px 14px', whiteSpace: 'nowrap' }}
            >
              All ({transactions.length})
            </button>
            <button
              className={`pill-btn ${filterType === 'income' ? 'active' : ''}`}
              onClick={() => setFilterType('income')}
              style={{ fontSize: 12, padding: '6px 14px', whiteSpace: 'nowrap' }}
            >
              Income
            </button>
            <button
              className={`pill-btn ${filterType === 'expense' ? 'active' : ''}`}
              onClick={() => setFilterType('expense')}
              style={{ fontSize: 12, padding: '6px 14px', whiteSpace: 'nowrap' }}
            >
              Expenses
            </button>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 12, fontSize: 12, fontWeight: 700 }}>
            <span style={{ color: 'var(--accent-income)' }}>
              +{format(totalIncomeMinor)}
            </span>
            <span style={{ color: 'var(--text-primary)' }}>
              -{format(totalExpenseMinor)}
            </span>
          </div>
        </div>
      </div>

      {/* Transactions Data Table */}
      <div className="card" style={{ padding: '0px', overflow: 'hidden' }}>
        {sorted.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '40px 20px', color: 'var(--text-muted)' }}>
            <p style={{ fontSize: 14, fontWeight: 600 }}>No matching transactions found.</p>
            <p style={{ fontSize: 12, marginTop: 4 }}>Try clearing search keywords or selecting "All Categories".</p>
          </div>
        ) : (
          <div className="data-table-container">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Description</th>
                  <th>Category</th>
                  <th>Date & Time</th>
                  <th>Method</th>
                  <th style={{ textAlign: 'right' }}>Amount</th>
                </tr>
              </thead>
              <tbody>
                {sorted.map((tx) => {
                  const isIncome = tx.type === 'income';
                  return (
                    <tr
                      key={tx.id}
                      onClick={() => onSelectTransaction(tx)}
                      style={{ cursor: 'pointer' }}
                    >
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                          <CategoryIcon
                            icon={tx.category?.icon}
                            name={tx.title}
                            color={tx.category?.color || (isIncome ? '#10B981' : '#64748B')}
                            size={18}
                          />
                          <div>
                            <div style={{ fontWeight: 700, color: 'var(--text-primary)', fontSize: 13 }}>
                              {tx.title}
                            </div>
                            {tx.notes && (
                              <div style={{ fontSize: 11, color: 'var(--text-muted)', maxWidth: 220, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                {tx.notes}
                              </div>
                            )}
                          </div>
                        </div>
                      </td>
                      <td>
                        <span
                          style={{
                            fontSize: 11,
                            fontWeight: 600,
                            padding: '2px 7px',
                            borderRadius: 6,
                            backgroundColor: 'var(--bg-card-subtle)',
                            color: 'var(--text-secondary)'
                          }}
                        >
                          {tx.category?.name || (isIncome ? 'Income' : 'Expense')}
                        </span>
                      </td>
                      <td style={{ fontSize: 12, color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>
                        {formatDateLabel(tx.date)} • {tx.time || '10:42 AM'}
                      </td>
                      <td>
                        <span
                          style={{
                            fontSize: 11,
                            fontWeight: 600,
                            color: 'var(--text-secondary)',
                            backgroundColor: 'var(--bg-input)',
                            padding: '2px 7px',
                            borderRadius: 6
                          }}
                        >
                          {tx.paymentMethod || 'UPI'}
                        </span>
                      </td>
                      <td style={{ textAlign: 'right', fontWeight: 800, fontSize: 14, color: isIncome ? 'var(--accent-income)' : 'var(--text-primary)', whiteSpace: 'nowrap' }}>
                        {isIncome ? '+' : '-'}{format(tx.amount)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
