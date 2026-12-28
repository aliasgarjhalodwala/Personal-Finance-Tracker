import React, { useState } from 'react';
import { Plus, Trash2, Edit2 } from 'lucide-react';
import { Category, Transaction } from '../types';
import { CategoryIcon } from '../components/ui/CategoryIcon';
import { CategoryFormModal } from '../components/categories/CategoryFormModal';
import { useCurrency } from '../context/CurrencyContext';

interface CategoriesScreenProps {
  categories: Category[];
  transactions: Transaction[];
  onCreateCategory: (name: string, icon: string, color: string, type: 'expense' | 'income') => Promise<void>;
  onUpdateCategory?: (id: string, updates: Partial<Category>) => Promise<void>;
  onDeleteCategory?: (id: string) => Promise<void>;
  isLoading?: boolean;
}

export const CategoriesScreen: React.FC<CategoriesScreenProps> = ({
  categories,
  transactions,
  onCreateCategory,
  onUpdateCategory,
  onDeleteCategory
}) => {
  const { format } = useCurrency();
  const [filterType, setFilterType] = useState<'all' | 'expense' | 'income'>('all');
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);

  const filteredCategories = categories.filter((c) => {
    if (filterType === 'all') return true;
    return c.type === filterType;
  });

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

  return (
    <div className="page">
      <div className="page-head">
        <div className="page-head-main">
          <div className="eyebrow">Organisation</div>
          <h1 className="page-title">Categories</h1>
          <p className="page-subtitle">
            Shape how your money is grouped. Customise names, icons and colours to match the way you think.
          </p>
        </div>

        <div className="head-actions">
          <button className="btn-primary btn-sm" onClick={() => setShowAddModal(true)}>
            <Plus size={15} strokeWidth={2.5} />
            <span>Add category</span>
          </button>
        </div>
      </div>

      <div className="filter-pills">
        <button
          className={`pill-btn ${filterType === 'all' ? 'active' : ''}`}
          onClick={() => setFilterType('all')}
        >
          All ({categories.length})
        </button>
        <button
          className={`pill-btn ${filterType === 'expense' ? 'active' : ''}`}
          onClick={() => setFilterType('expense')}
        >
          Expense
        </button>
        <button
          className={`pill-btn ${filterType === 'income' ? 'active' : ''}`}
          onClick={() => setFilterType('income')}
        >
          Income
        </button>
      </div>

      <div className="grid-3">
        {filteredCategories.map((cat) => {
          const stats = categoryStats.get(cat.id) || { count: 0, totalMinor: 0 };
          const isExpense = cat.type === 'expense';

          return (
            <div key={cat.id} className="card card-interactive category-card">
              <div className="category-card-top">
                <div className="tx-row-main">
                  <CategoryIcon icon={cat.icon} name={cat.name} color={cat.color} size={21} />
                  <div style={{ minWidth: 0 }}>
                    <div className="category-card-name">{cat.name}</div>
                    <div className="category-card-tags">
                      <span className={`chip ${isExpense ? 'chip-expense' : 'chip-income'}`}>
                        {cat.type}
                      </span>
                      {cat.isSystem && <span className="chip chip-neutral">Default</span>}
                    </div>
                  </div>
                </div>

                <div className="category-card-actions">
                  {!cat.isSystem && onUpdateCategory && (
                    <button
                      className="icon-ghost"
                      onClick={() => setEditingCategory(cat)}
                      title="Edit category"
                      aria-label={`Edit ${cat.name}`}
                    >
                      <Edit2 size={15} />
                    </button>
                  )}

                  {!cat.isSystem && onDeleteCategory && (
                    <button
                      className="icon-ghost"
                      onClick={() => onDeleteCategory(cat.id)}
                      title="Delete category"
                      aria-label={`Delete ${cat.name}`}
                    >
                      <Trash2 size={15} />
                    </button>
                  )}
                </div>
              </div>

              <div className="category-card-foot">
                <span className="category-card-count">
                  {stats.count} {stats.count === 1 ? 'transaction' : 'transactions'}
                </span>
                <span
                  className="category-card-total"
                  style={{ color: isExpense ? 'var(--text-primary)' : 'var(--accent-income)' }}
                >
                  {isExpense ? '' : '+'}{format(stats.totalMinor)}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {showAddModal && (
        <CategoryFormModal
          initialType={filterType === 'income' ? 'income' : 'expense'}
          title="Create custom category"
          submitText="Create category"
          onClose={() => setShowAddModal(false)}
          onSave={async (name, icon, color, type) => {
            await onCreateCategory(name, icon, color, type);
          }}
        />
      )}

      {editingCategory && (
        <CategoryFormModal
          initialName={editingCategory.name}
          initialIcon={editingCategory.icon}
          initialColor={editingCategory.color}
          initialType={editingCategory.type}
          title={`Edit “${editingCategory.name}”`}
          submitText="Update category"
          onClose={() => setEditingCategory(null)}
          onSave={async (name, icon, color, type) => {
            if (onUpdateCategory) {
              await onUpdateCategory(editingCategory.id, { name, icon, color, type });
            }
            setEditingCategory(null);
          }}
        />
      )}
    </div>
  );
};
