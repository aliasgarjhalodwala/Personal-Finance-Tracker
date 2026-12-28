import React, { useState, useEffect } from 'react';
import { Search, X, ArrowUpRight } from 'lucide-react';
import { Category, Transaction } from '../../types';
import { transactionsApi } from '../../api/transactions';
import { TransactionItem } from '../transactions/TransactionItem';

interface GlobalSearchModalProps {
  categories: Category[];
  onClose: () => void;
  onSelectTransaction: (tx: Transaction) => void;
}

export const GlobalSearchModal: React.FC<GlobalSearchModalProps> = ({
  categories,
  onClose,
  onSelectTransaction
}) => {
  const [query, setQuery] = useState('');
  const [selectedType, setSelectedType] = useState<'all' | 'expense' | 'income'>('all');
  const [selectedCategory, setSelectedCategory] = useState<string>('');
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState<string>('');
  const [results, setResults] = useState<Transaction[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);

  const recentSearches = ['Coffee', 'Uber', 'September', 'Zomato', 'Salary'];

  const performSearch = async () => {
    setIsLoading(true);
    setHasSearched(true);
    try {
      const data = await transactionsApi.list({
        search: query.trim() || undefined,
        type: selectedType !== 'all' ? selectedType : undefined,
        categoryId: selectedCategory || undefined,
        paymentMethod: selectedPaymentMethod || undefined,
        limit: 50
      });
      setResults(data);
    } catch {
      setResults([]);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  // Debounced search on typing
  useEffect(() => {
    if (!query && selectedType === 'all' && !selectedCategory && !selectedPaymentMethod) {
      return;
    }
    const timer = setTimeout(() => {
      performSearch();
    }, 300);
    return () => clearTimeout(timer);
  }, [query, selectedType, selectedCategory, selectedPaymentMethod]);

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div
        className="modal-dialog search-modal"
        role="dialog"
        aria-modal="true"
        aria-label="Search transactions"
        onClick={(e) => e.stopPropagation()}
        style={{
          maxWidth: 600,
          padding: '22px 24px',
          display: 'flex',
          flexDirection: 'column',
          gap: 16
        }}
      >
        {/* Search header */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div className="search-field" style={{ flex: 1 }}>
            <Search size={17} />
            <input
              autoFocus
              type="text"
              placeholder="Search by merchant, note, or category…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                className="icon-ghost"
                style={{ padding: 2 }}
                aria-label="Clear search"
              >
                <X size={15} />
              </button>
            )}
          </div>

          <button type="button" onClick={onClose} className="modal-close" aria-label="Close">
            <X size={16} />
          </button>
        </div>

        {/* Recent searches */}
        <div>
          <div className="modal-section-label">Try searching for</div>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {recentSearches.map((term) => (
              <button
                key={term}
                type="button"
                className="icon-group-pill"
                style={{ background: 'var(--bg-input)', border: '1px solid var(--border-color)' }}
                onClick={() => setQuery(term)}
              >
                {term}
              </button>
            ))}
          </div>
        </div>

        {/* Filters */}
        <div className="filter-grid">
          <select
            className="select-control"
            style={{ height: 38 }}
            value={selectedType}
            onChange={(e) => setSelectedType(e.target.value as any)}
            aria-label="Filter by type"
          >
            <option value="all">All types</option>
            <option value="expense">Expense</option>
            <option value="income">Income</option>
          </select>

          <select
            className="select-control"
            style={{ height: 38 }}
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            aria-label="Filter by category"
          >
            <option value="">All categories</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>

          <select
            className="select-control"
            style={{ height: 38 }}
            value={selectedPaymentMethod}
            onChange={(e) => setSelectedPaymentMethod(e.target.value)}
            aria-label="Filter by payment method"
          >
            <option value="">All methods</option>
            <option value="UPI">UPI</option>
            <option value="Card">Card</option>
            <option value="Cash">Cash</option>
            <option value="Net Banking">Net Banking</option>
          </select>
        </div>

        {/* Results */}
        {hasSearched && (
          <div style={{ maxHeight: 320, overflowY: 'auto', margin: '0 -6px', padding: '0 6px' }}>
            <div className="modal-section-label" style={{ marginTop: 2 }}>
              {isLoading ? 'Searching…' : `Results (${results.length})`}
            </div>

            {isLoading ? (
              <div className="empty-note" style={{ padding: '26px 0' }}>Looking through your transactions…</div>
            ) : results.length === 0 ? (
              <div className="empty-note" style={{ padding: '26px 0' }}>
                No matching transactions found. Try a different keyword or filter.
              </div>
            ) : (
              <div className="tx-list">
                {results.map((tx) => (
                  <TransactionItem
                    key={tx.id}
                    transaction={tx}
                    onClick={(t) => {
                      onSelectTransaction(t);
                      onClose();
                    }}
                  />
                ))}
              </div>
            )}
          </div>
        )}

        {!hasSearched && (
          <div className="empty-note" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 5, padding: '14px 0 6px', fontSize: 12 }}>
            <ArrowUpRight size={13} /> Tip: press Esc or click outside to close
          </div>
        )}
      </div>
    </div>
  );
};
