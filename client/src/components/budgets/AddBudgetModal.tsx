import React, { useState } from 'react';
import { X, Trash2, CalendarRange } from 'lucide-react';
import { Budget, Category } from '../../types';
import { useCurrency } from '../../context/CurrencyContext';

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
      <div
        className="modal-content"
        role="dialog"
        aria-modal="true"
        aria-label={initialBudget ? 'Edit budget' : 'Add monthly budget'}
        onClick={(e) => e.stopPropagation()}
        style={{ maxWidth: 460 }}
      >
        <div className="modal-head">
          <div>
            <h2 className="modal-title">{initialBudget ? 'Edit budget' : 'New monthly budget'}</h2>
            <p className="modal-sub">
              <CalendarRange size={12} style={{ verticalAlign: '-2px', marginRight: 4 }} />
              {activeMonth} · Set a gentle limit for one category.
            </p>
          </div>
          <button type="button" onClick={onClose} className="modal-close" aria-label="Close">
            <X size={16} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="form-stack">
          <div className="field">
            <label className="field-label" htmlFor="budget-category">Category</label>
            <select
              id="budget-category"
              className="select-control"
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              disabled={Boolean(initialBudget)}
              style={{ height: 42 }}
            >
              {expenseCategories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div className="field">
            <label className="field-label" htmlFor="budget-amount">
              Budget limit ({currencySymbol})
            </label>
            <input
              id="budget-amount"
              className="input"
              type="number"
              min="1"
              step="1"
              value={amountStr}
              onChange={(e) => setAmountStr(e.target.value)}
              placeholder="e.g. 4000"
              required
            />
          </div>

          <div className="field">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <label className="field-label" htmlFor="budget-threshold">
                Alert threshold
              </label>
              <span className="chip chip-accent">{alertThreshold}%</span>
            </div>
            <input
              id="budget-threshold"
              type="range"
              min="50"
              max="95"
              step="5"
              value={alertThreshold}
              onChange={(e) => setAlertThreshold(Number(e.target.value))}
              style={{ width: '100%', accentColor: 'var(--primary)', cursor: 'pointer' }}
            />
            <span style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>
              We’ll nudge you before you cross this share of the budget.
            </span>
          </div>

          <div className="split-actions">
            {initialBudget && onDelete && (
              <button
                type="button"
                className="icon-danger-btn"
                onClick={handleDelete}
                disabled={isDeleting}
                title="Delete budget"
                aria-label="Delete budget"
              >
                <Trash2 size={17} />
              </button>
            )}

            <button
              type="submit"
              className="btn-primary grow"
              disabled={isSaving || isDeleting}
            >
              {isSaving ? 'Saving…' : initialBudget ? 'Update budget' : 'Create budget'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
