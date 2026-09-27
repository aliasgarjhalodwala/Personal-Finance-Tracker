import React, { useState } from 'react';
import { X, Trash2 } from 'lucide-react';
import { Budget, Category } from '../../types';
import { useCurrency } from '../../context/CurrencyContext';
import { CategoryIcon } from '../ui/CategoryIcon';

interface AddBudgetModalProps {
  categories: Category[];
  initialBudget?: Budget | null;
  activeMonth: string; // YYYY-MM
  onClose: () => void;
  onSave: (data: {
    categoryId: string;
    amountInMinorUnits: number;
    month: string;
    alertThreshold: number;
  }) => Promise<void>;
  onDelete?: (id: string) => Promise<void>;
}

export const AddBudgetModal: React.FC<AddBudgetModalProps> = ({
  categories,
  initialBudget,
  activeMonth,
  onClose,
  onSave,
  onDelete
}) => {
  const { currencySymbol, fromMinor, toMinor } = useCurrency();

  // Filter expense categories only
  const expenseCategories = categories.filter((c) => c.type === 'expense' || c.isSystem);

  const [categoryId, setCategoryId] = useState<string>(
    initialBudget?.categoryId || (expenseCategories[0]?.id || 'cat-food')
  );

  const [amountStr, setAmountStr] = useState<string>(
    initialBudget ? String(fromMinor(initialBudget.amount)) : '3000'
  );

  const [alertThreshold, setAlertThreshold] = useState<number>(
    initialBudget?.alertThreshold || 80
  );

  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const num = parseFloat(amountStr);
    if (isNaN(num) || num <= 0) {
      alert('Please enter a valid budget amount');
      return;
    }

    try {
      setIsSaving(true);
      await onSave({
        categoryId,
        amountInMinorUnits: toMinor(num),
        month: activeMonth,
        alertThreshold
      });
      onClose();
    } catch (err: any) {
      alert(err.message || 'Failed to save budget');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!initialBudget || !onDelete) return;
    if (!window.confirm('Are you sure you want to delete this budget?')) return;

    try {
      setIsDeleting(true);
      await onDelete(initialBudget.id);
      onClose();
    } catch (err: any) {
      alert(err.message || 'Failed to delete budget');
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="bottom-sheet" onClick={(e) => e.stopPropagation()}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
          <h2 style={{ fontSize: 18, fontWeight: 700, margin: 0, color: 'var(--text-primary)' }}>
            {initialBudget ? 'Edit Budget' : 'Add Monthly Budget'}
          </h2>
          <button
            onClick={onClose}
            style={{
              width: 32,
              height: 32,
              borderRadius: 16,
              border: 'none',
              backgroundColor: 'var(--bg-input)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer'
            }}
          >
            <X size={16} />
          </button>
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {/* Category Selector */}
          <div>
            <label style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-secondary)', display: 'block', marginBottom: 8 }}>
              Category
            </label>
            <select
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              disabled={Boolean(initialBudget)}
              style={{
                width: '100%',
                height: 48,
                borderRadius: 14,
                border: '1px solid var(--border-color)',
                backgroundColor: 'var(--bg-card)',
                color: 'var(--text-primary)',
                padding: '0 14px',
                fontSize: 15,
                fontWeight: 600,
                outline: 'none'
              }}
            >
              {expenseCategories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          {/* Amount Input */}
          <div>
            <label style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-secondary)', display: 'block', marginBottom: 8 }}>
              Budget Limit ({currencySymbol})
            </label>
            <input
              type="number"
              min="1"
              step="1"
              value={amountStr}
              onChange={(e) => setAmountStr(e.target.value)}
              placeholder="e.g. 4000"
              style={{
                width: '100%',
                height: 48,
                borderRadius: 14,
                border: '1px solid var(--border-color)',
                backgroundColor: 'var(--bg-card)',
                color: 'var(--text-primary)',
                padding: '0 14px',
                fontSize: 16,
                fontWeight: 700,
                outline: 'none'
              }}
              required
            />
          </div>

          {/* Alert Threshold Slider */}
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
              <label style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-secondary)' }}>
                Warning Notification Threshold
              </label>
              <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--primary)' }}>
                {alertThreshold}%
              </span>
            </div>
            <input
              type="range"
              min="50"
              max="95"
              step="5"
              value={alertThreshold}
              onChange={(e) => setAlertThreshold(Number(e.target.value))}
              style={{ width: '100%', accentColor: 'var(--primary)' }}
            />
            <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>
              Get alerted before you exceed your category budget
            </span>
          </div>

          <div style={{ display: 'flex', gap: 10, marginTop: 12 }}>
            {initialBudget && onDelete && (
              <button
                type="button"
                onClick={handleDelete}
                disabled={isDeleting}
                style={{
                  width: 50,
                  height: 50,
                  borderRadius: 16,
                  border: '1px solid #FCA5A5',
                  backgroundColor: '#FEF2F2',
                  color: '#EF4444',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer'
                }}
              >
                <Trash2 size={18} />
              </button>
            )}

            <button
              type="submit"
              className="btn-primary"
              disabled={isSaving || isDeleting}
              style={{ flex: 1 }}
            >
              {isSaving ? 'Saving...' : initialBudget ? 'Update Budget' : 'Create Budget'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
