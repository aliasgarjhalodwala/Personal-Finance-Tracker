import React, { useState, useRef, useEffect } from 'react';
import { X, Calendar, CreditCard, FileText, Tag, ChevronRight } from 'lucide-react';
import { Category, Transaction } from '../../types';
import { useCurrency } from '../../context/CurrencyContext';
import { CategoryPickerModal } from './CategoryPickerModal';
import { DatePickerModal } from './DatePickerModal';
import { NotesModal } from './NotesModal';
import { PAYMENT_METHODS } from '../../config/constants';
import { getCurrentTimeString } from '../../utils/date';

interface AddTransactionModalProps {
  categories: Category[];
  initialData?: Transaction | null;
  initialType?: 'expense' | 'income';
  onClose: () => void;
  onSave: (data: {
    type: 'expense' | 'income';
    amountInMinorUnits: number;
    title: string;
    categoryId: string;
    paymentMethod: string;
    date: string;
    time: string;
    notes: string;
  }) => Promise<void>;
  onCreateCustomCategory?: (name: string, icon: string, color: string, type: 'expense' | 'income') => Promise<void>;
}

export const AddTransactionModal: React.FC<AddTransactionModalProps> = ({
  categories,
  initialData,
  initialType = 'expense',
  onClose,
  onSave,
  onCreateCustomCategory
}) => {
  const { currencySymbol, fromMinor, toMinor } = useCurrency();
  const amountInputRef = useRef<HTMLInputElement>(null);

  const startingType = initialData?.type || initialType;

  const [type, setType] = useState<'expense' | 'income'>(startingType);
  const [amountStr, setAmountStr] = useState<string>(() => {
    if (initialData) return String(fromMinor(initialData.amount));
    return '';
  });

  const [title, setTitle] = useState(initialData?.title || '');
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>(() => {
    if (initialData?.categoryId) return initialData.categoryId;
    const defaultCat = categories.find(c => c.type === startingType);
    return defaultCat ? defaultCat.id : (categories[0]?.id || 'cat-food');
  });

  const [date, setDate] = useState(initialData?.date || new Date().toISOString().split('T')[0]);
  const [time, setTime] = useState(initialData?.time || getCurrentTimeString());
  const [paymentMethod, setPaymentMethod] = useState(initialData?.paymentMethod || 'UPI');
  const [notes, setNotes] = useState(initialData?.notes || '');

  const [showCategoryPicker, setShowCategoryPicker] = useState(false);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showNotesModal, setShowNotesModal] = useState(false);
  const [showPaymentPicker, setShowPaymentPicker] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const selectedCategory = categories.find(c => c.id === selectedCategoryId);

  useEffect(() => {
    const timer = setTimeout(() => amountInputRef.current?.focus(), 120);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !showCategoryPicker && !showDatePicker && !showNotesModal && !showPaymentPicker) {
        onClose();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose, showCategoryPicker, showDatePicker, showNotesModal, showPaymentPicker]);

  const handleAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    if (/^\d*\.?\d{0,2}$/.test(val)) setAmountStr(val);
  };

  const switchType = (next: 'expense' | 'income') => {
    setType(next);
    const current = categories.find(c => c.id === selectedCategoryId);
    if (!current || current.type !== next) {
      const cat = categories.find(c => c.type === next);
      if (cat) setSelectedCategoryId(cat.id);
    }
  };

  const handleSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const num = parseFloat(amountStr);
    if (isNaN(num) || num <= 0) {
      alert('Please enter a valid amount greater than zero.');
      amountInputRef.current?.focus();
      return;
    }

    const finalTitle = title.trim() || selectedCategory?.name || (type === 'income' ? 'Income' : 'Expense');

    try {
      setIsSaving(true);
      await onSave({
        type,
        amountInMinorUnits: toMinor(num),
        title: finalTitle,
        categoryId: selectedCategoryId,
        paymentMethod,
        date,
        time,
        notes
      });
      onClose();
    } catch (err: any) {
      alert(err.message || 'Failed to save transaction');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true" aria-label={initialData ? 'Edit transaction' : 'New transaction'}>
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12, marginBottom: 18 }}>
          <div>
            <h2 style={{ fontSize: 19, fontWeight: 700, margin: 0, color: 'var(--text-primary)' }}>
              {initialData ? 'Edit transaction' : 'New transaction'}
            </h2>
            <p style={{ fontSize: 12.5, color: 'var(--text-secondary)', marginTop: 3 }}>
              {type === 'expense' ? 'Record money going out.' : 'Record money coming in.'}
            </p>
          </div>
          <button type="button" onClick={onClose} className="modal-close" aria-label="Close">
            <X size={16} />
          </button>
        </div>

        <div className="segmented composer-type">
          <button
            type="button"
            className={`segmented-btn expense ${type === 'expense' ? 'active' : ''}`}
            onClick={() => switchType('expense')}
          >
            Expense
          </button>
          <button
            type="button"
            className={`segmented-btn income ${type === 'income' ? 'active' : ''}`}
            onClick={() => switchType('income')}
          >
            Income
          </button>
        </div>

        <div className={`composer-amount ${type}`}>
          <span className="currency">{currencySymbol}</span>
          <input
            ref={amountInputRef}
            type="text"
            inputMode="decimal"
            placeholder="0.00"
            value={amountStr}
            onChange={handleAmountChange}
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleSubmit();
            }}
            aria-label="Amount"
          />
        </div>

        <div className="field" style={{ marginBottom: 16 }}>
          <label className="field-label" htmlFor="tx-merchant">Merchant or description</label>
          <input
            id="tx-merchant"
            className="input"
            type="text"
            placeholder="e.g. Blue Tokai Coffee, Salary, Rent"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
        </div>

        <div className="composer-details">
          <button type="button" className="composer-row" onClick={() => setShowCategoryPicker(true)}>
            <span className="composer-row-label">
              <Tag size={16} />
              <span>Category</span>
            </span>
            <span className="composer-row-value">
              {selectedCategory && (
                <span
                  style={{
                    width: 9,
                    height: 9,
                    borderRadius: '50%',
                    backgroundColor: selectedCategory.color || 'var(--primary)',
                    flexShrink: 0
                  }}
                />
              )}
              <span>{selectedCategory?.name || 'Select category'}</span>
              <ChevronRight size={15} style={{ color: 'var(--text-muted)', flexShrink: 0 }} />
            </span>
          </button>

          <button type="button" className="composer-row" onClick={() => setShowDatePicker(true)}>
            <span className="composer-row-label">
              <Calendar size={16} />
              <span>Date & time</span>
            </span>
            <span className="composer-row-value">
              <span>{date} · {time}</span>
              <ChevronRight size={15} style={{ color: 'var(--text-muted)', flexShrink: 0 }} />
            </span>
          </button>

          <button type="button" className="composer-row" onClick={() => setShowPaymentPicker(true)}>
            <span className="composer-row-label">
              <CreditCard size={16} />
              <span>Paid with</span>
            </span>
            <span className="composer-row-value">
              <span>{paymentMethod}</span>
              <ChevronRight size={15} style={{ color: 'var(--text-muted)', flexShrink: 0 }} />
            </span>
          </button>

          <button type="button" className="composer-row" onClick={() => setShowNotesModal(true)}>
            <span className="composer-row-label">
              <FileText size={16} />
              <span>Note</span>
            </span>
            <span className="composer-row-value muted">
              <span>{notes || 'Add a note'}</span>
              <ChevronRight size={15} style={{ color: 'var(--text-muted)', flexShrink: 0 }} />
            </span>
          </button>
        </div>

        <div style={{ display: 'flex', gap: 10 }}>
          <button type="button" className="btn-secondary" onClick={onClose} style={{ flex: 1 }}>
            Cancel
          </button>
          <button
            type="button"
            className="btn-primary"
            onClick={() => handleSubmit()}
            disabled={isSaving || !amountStr || parseFloat(amountStr) <= 0}
            style={{ flex: 2 }}
          >
            {isSaving ? 'Saving…' : initialData ? 'Update transaction' : type === 'income' ? 'Add income' : 'Add expense'}
          </button>
        </div>

        {showCategoryPicker && (
          <CategoryPickerModal
            categories={categories}
            selectedCategoryId={selectedCategoryId}
            type={type}
            onSelect={(c) => setSelectedCategoryId(c.id)}
            onClose={() => setShowCategoryPicker(false)}
            onCreateCustom={onCreateCustomCategory}
          />
        )}

        {showDatePicker && (
          <DatePickerModal
            initialDate={date}
            initialTime={time}
            onSelect={(d, t) => {
              setDate(d);
              if (t) setTime(t);
            }}
            onClose={() => setShowDatePicker(false)}
          />
        )}

        {showNotesModal && (
          <NotesModal
            initialNotes={notes}
            onSave={(n) => setNotes(n)}
            onClose={() => setShowNotesModal(false)}
          />
        )}

        {showPaymentPicker && (
          <div className="modal-overlay" onClick={() => setShowPaymentPicker(false)}>
            <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: 400, padding: 24 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                <h3 style={{ fontSize: 17, fontWeight: 700, margin: 0, color: 'var(--text-primary)' }}>Payment method</h3>
                <button type="button" onClick={() => setShowPaymentPicker(false)} className="modal-close" aria-label="Close">
                  <X size={16} />
                </button>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {PAYMENT_METHODS.map((pm) => (
                  <button
                    key={pm}
                    type="button"
                    onClick={() => {
                      setPaymentMethod(pm);
                      setShowPaymentPicker(false);
                    }}
                    style={{
                      height: 46,
                      borderRadius: 12,
                      border: '1px solid var(--border-color)',
                      backgroundColor: paymentMethod === pm ? 'var(--primary-light)' : 'var(--bg-card)',
                      color: paymentMethod === pm ? 'var(--primary)' : 'var(--text-primary)',
                      fontWeight: paymentMethod === pm ? 650 : 500,
                      fontSize: 14,
                      cursor: 'pointer',
                      textAlign: 'left',
                      padding: '0 14px',
                      transition: 'all 0.15s ease'
                    }}
                  >
                    {pm}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
