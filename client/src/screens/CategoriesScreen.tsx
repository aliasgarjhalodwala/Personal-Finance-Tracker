import React, { useState } from 'react';
import { Plus, Tag, Trash2, Edit2, Check, ArrowUpRight, ArrowDownLeft } from 'lucide-react';
import { Category, Transaction } from '../types';
import { CategoryIcon } from '../components/ui/CategoryIcon';
import { useCurrency } from '../context/CurrencyContext';

interface CategoriesScreenProps {
  categories: Category[];
  transactions: Transaction[];
  onCreateCategory: (name: string, icon: string, color: string, type: 'expense' | 'income') => Promise<void>;
  onDeleteCategory?: (id: string) => Promise<void>;
  isLoading?: boolean;
}

const AVAILABLE_ICONS = [
  'utensils', 'car', 'shopping-bag', 'file-text', 'film',
  'heart-pulse', 'graduation-cap', 'briefcase', 'laptop',
  'trending-up', 'more-horizontal', 'home', 'plane', 'gift', 'coffee'
];

const AVAILABLE_COLORS = [
  '#EA580C', '#3B82F6', '#F97316', '#6366F1', '#EC4899',
  '#EF4444', '#8B5CF6', '#10B981', '#06B6D4', '#14B8A6',
  '#64748B', '#F59E0B', '#84CC16', '#6D28D9', '#0284C7'
];

export const CategoriesScreen: React.FC<CategoriesScreenProps> = ({
  categories,
  transactions,
  onCreateCategory,
  onDeleteCategory,
  isLoading
}) => {
  const { format } = useCurrency();
  const [filterType, setFilterType] = useState<'all' | 'expense' | 'income'>('all');
  const [showAddModal, setShowAddModal] = useState(false);

  // Form states for new category
  const [name, setName] = useState('');
  const [selectedType, setSelectedType] = useState<'expense' | 'income'>('expense');
  const [selectedIcon, setSelectedIcon] = useState('utensils');
  const [selectedColor, setSelectedColor] = useState('#EA580C');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const filteredCategories = categories.filter((c) => {
    if (filterType === 'all') return true;
    return c.type === filterType;
  });

  // Calculate category stats
  const categoryStats = new Map<string, { count: number; totalMinor: number }>();
  transactions.forEach((tx) => {
    if (tx.categoryId) {
      const existing = categoryStats.get(tx.categoryId) || { count: 0, totalMinor: 0 };
      categoryStats.set(tx.categoryId, {
        count: existing.count + 1,
        totalMinor: existing.totalMinor + tx.amount
      });
    }
  });

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    try {
      setIsSubmitting(true);
      await onCreateCategory(name.trim(), selectedIcon, selectedColor, selectedType);
      setShowAddModal(false);
      setName('');
    } catch {
      // Toast handled by parent
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <h1 style={{ fontSize: 24, fontWeight: 800, margin: 0, color: 'var(--text-primary)' }}>
            Categories
          </h1>
          <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginTop: 4 }}>
            Manage and organize your transaction classifications
          </p>
        </div>

        <button
          className="btn-primary"
          onClick={() => setShowAddModal(true)}
          style={{ height: 40, padding: '0 16px', fontSize: 13 }}
        >
          <Plus size={16} strokeWidth={2.5} />
          <span>Add Category</span>
        </button>
      </div>

      {/* Filter Tabs */}
      <div className="filter-pills">
        <button
          className={`pill-btn ${filterType === 'all' ? 'active' : ''}`}
          onClick={() => setFilterType('all')}
        >
          All Categories ({categories.length})
        </button>
        <button
          className={`pill-btn ${filterType === 'expense' ? 'active' : ''}`}
          onClick={() => setFilterType('expense')}
        >
          Expense Categories
        </button>
        <button
          className={`pill-btn ${filterType === 'income' ? 'active' : ''}`}
          onClick={() => setFilterType('income')}
        >
          Income Categories
        </button>
      </div>

      {/* Categories Grid */}
      <div className="grid-3">
        {filteredCategories.map((cat) => {
          const stats = categoryStats.get(cat.id) || { count: 0, totalMinor: 0 };
          const isExpense = cat.type === 'expense';

          return (
            <div
              key={cat.id}
              className="card card-interactive"
              style={{
                padding: '20px',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                gap: 16
              }}
            >
              <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                  <CategoryIcon icon={cat.icon} name={cat.name} color={cat.color} size={22} />
                  <div>
                    <div style={{ fontSize: 16, fontWeight: 700, color: 'var(--text-primary)' }}>
                      {cat.name}
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 3 }}>
                      <span
                        style={{
                          fontSize: 11,
                          fontWeight: 700,
                          color: isExpense ? '#EF4444' : '#10B981',
                          backgroundColor: isExpense ? 'var(--accent-danger-bg)' : 'var(--accent-income-bg)',
                          padding: '2px 6px',
                          borderRadius: 6,
                          textTransform: 'uppercase'
                        }}
                      >
                        {cat.type}
                      </span>
                      {cat.isSystem && (
                        <span style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 600 }}>
                          Default
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {!cat.isSystem && onDeleteCategory && (
                  <button
                    onClick={() => onDeleteCategory(cat.id)}
                    title="Delete Category"
                    style={{
                      background: 'none',
                      border: 'none',
                      color: 'var(--text-muted)',
                      cursor: 'pointer',
                      padding: 4
                    }}
                  >
                    <Trash2 size={16} />
                  </button>
                )}
              </div>

              {/* Stats Footer */}
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  paddingTop: 12,
                  borderTop: '1px solid var(--border-subtle)',
                  fontSize: 13
                }}
              >
                <span style={{ color: 'var(--text-secondary)', fontWeight: 500 }}>
                  {stats.count} {stats.count === 1 ? 'transaction' : 'transactions'}
                </span>
                <span style={{ fontWeight: 800, color: isExpense ? 'var(--text-primary)' : 'var(--accent-income)' }}>
                  {isExpense ? '' : '+'}{format(stats.totalMinor)}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Create Custom Category Modal */}
      {showAddModal && (
        <div className="modal-overlay" onClick={() => setShowAddModal(false)}>
          <div className="modal-dialog" onClick={(e) => e.stopPropagation()}>
            <h2 style={{ fontSize: 18, fontWeight: 800, marginBottom: 16, color: 'var(--text-primary)' }}>
              Create Custom Category
            </h2>

            <form onSubmit={handleCreate} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              {/* Type Switcher */}
              <div style={{ display: 'flex', backgroundColor: 'var(--bg-input)', borderRadius: 14, padding: 4 }}>
                <button
                  type="button"
                  onClick={() => setSelectedType('expense')}
                  style={{
                    flex: 1,
                    height: 36,
                    borderRadius: 10,
                    border: 'none',
                    backgroundColor: selectedType === 'expense' ? 'var(--bg-card)' : 'transparent',
                    color: selectedType === 'expense' ? '#EF4444' : 'var(--text-secondary)',
                    fontWeight: 700,
                    fontSize: 13,
                    cursor: 'pointer'
                  }}
                >
                  Expense
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedType('income')}
                  style={{
                    flex: 1,
                    height: 36,
                    borderRadius: 10,
                    border: 'none',
                    backgroundColor: selectedType === 'income' ? 'var(--bg-card)' : 'transparent',
                    color: selectedType === 'income' ? '#10B981' : 'var(--text-secondary)',
                    fontWeight: 700,
                    fontSize: 13,
                    cursor: 'pointer'
                  }}
                >
                  Income
                </button>
              </div>

              {/* Category Name */}
              <div>
                <label style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-secondary)', display: 'block', marginBottom: 6 }}>
                  Category Name
                </label>
                <input
                  type="text"
                  placeholder="e.g. Subscriptions, Groceries..."
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  style={{
                    width: '100%',
                    height: 44,
                    borderRadius: 12,
                    border: '1px solid var(--border-color)',
                    backgroundColor: 'var(--bg-input)',
                    padding: '0 14px',
                    fontSize: 14,
                    color: 'var(--text-primary)',
                    outline: 'none'
                  }}
                  required
                />
              </div>

              {/* Color Selector */}
              <div>
                <label style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-secondary)', display: 'block', marginBottom: 8 }}>
                  Badge Color
                </label>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  {AVAILABLE_COLORS.map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setSelectedColor(c)}
                      style={{
                        width: 30,
                        height: 30,
                        borderRadius: 15,
                        backgroundColor: c,
                        border: selectedColor === c ? '3px solid var(--text-primary)' : 'none',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: '#FFFFFF'
                      }}
                    >
                      {selectedColor === c && <Check size={14} strokeWidth={3} />}
                    </button>
                  ))}
                </div>
              </div>

              {/* Action Buttons */}
              <div style={{ display: 'flex', gap: 10, marginTop: 12 }}>
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => setShowAddModal(false)}
                  style={{ flex: 1 }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn-primary"
                  disabled={isSubmitting || !name.trim()}
                  style={{ flex: 1 }}
                >
                  {isSubmitting ? 'Saving...' : 'Create Category'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
