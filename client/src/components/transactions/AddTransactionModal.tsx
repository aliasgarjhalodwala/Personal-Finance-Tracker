import React, { useState } from 'react';
import { X, Calendar, Clock, CreditCard, FileText, Tag, Delete, Edit } from 'lucide-react';
import { Category, Transaction } from '../../types';
import { useCurrency } from '../../context/CurrencyContext';
import { CategoryPickerModal } from './CategoryPickerModal';
import { DatePickerModal } from './DatePickerModal';
import { NotesModal } from './NotesModal';
import { PAYMENT_METHODS } from '../../config/constants';

interface AddTransactionModalProps {
  categories: Category[];
  initialData?: Transaction | null;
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
  onClose,
  onSave,
  onCreateCustomCategory
}) => {
  const { currencySymbol, fromMinor, toMinor } = useCurrency();

  const [type, setType] = useState<'expense' | 'income'>(initialData?.type || 'expense');
  const [amountStr, setAmountStr] = useState<string>(() => {
    if (initialData) {
      return String(fromMinor(initialData.amount));
    }
    return '0';
  });

  const [title, setTitle] = useState(initialData?.title || '');
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>(() => {
    if (initialData?.categoryId) return initialData.categoryId;
    const defaultCat = categories.find(c => c.type === (initialData?.type || 'expense'));
    return defaultCat ? defaultCat.id : (categories[0]?.id || 'cat-food');
  });

  const [date, setDate] = useState(initialData?.date || new Date().toISOString().split('T')[0]);
  const [time, setTime] = useState(initialData?.time || '10:42 AM');
  const [paymentMethod, setPaymentMethod] = useState(initialData?.paymentMethod || 'UPI');
  const [notes, setNotes] = useState(initialData?.notes || '');

  // Sub-modal states
  const [showCategoryPicker, setShowCategoryPicker] = useState(false);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showNotesModal, setShowNotesModal] = useState(false);
  const [showPaymentPicker, setShowPaymentPicker] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const selectedCategory = categories.find(c => c.id === selectedCategoryId);

  // Keypad Handlers
  const handleKeyPress = (char: string) => {
    if (char === 'backspace') {
      if (amountStr.length <= 1 || amountStr === '0') {
        setAmountStr('0');
      } else {
        setAmountStr(amountStr.slice(0, -1));
      }
      return;
    }

    if (char === '.') {
      if (!amountStr.includes('.')) {
        setAmountStr(amountStr + '.');
      }
      return;
    }

    // Number pressed
    if (amountStr === '0') {
      setAmountStr(char);
    } else {
      // Limit to 2 decimal places
      if (amountStr.includes('.')) {
        const parts = amountStr.split('.');
        if (parts[1].length >= 2) return;
      }
      if (amountStr.length >= 8) return;
      setAmountStr(amountStr + char);
    }
  };

  const handleSubmit = async () => {
    const num = parseFloat(amountStr);
    if (isNaN(num) || num <= 0) {
      alert('Please enter a valid amount greater than zero.');
      return;
    }

    // Default title from category if empty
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
      <div
        className="bottom-sheet"
        onClick={(e) => e.stopPropagation()}
        style={{ height: '96%', maxHeight: '96%', padding: '16px 20px 24px 20px' }}
      >
        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
          <div style={{ width: 32 }} />
          <h2 style={{ fontSize: 16, fontWeight: 700, margin: 0, color: 'var(--text-primary)' }}>
            {initialData ? 'Edit Transaction' : 'Add Transaction'}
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
              cursor: 'pointer',
              color: 'var(--text-secondary)'
            }}
          >
            <X size={16} />
          </button>
        </div>

        {/* Segmented Expense / Income Toggle (Screen 3) */}
        <div
          style={{
            display: 'flex',
            backgroundColor: 'var(--bg-input)',
            borderRadius: 16,
            padding: 4,
            marginBottom: 16
          }}
        >
          <button
            type="button"
            onClick={() => {
              setType('expense');
              const cat = categories.find(c => c.type === 'expense');
              if (cat) setSelectedCategoryId(cat.id);
            }}
            style={{
              flex: 1,
              height: 38,
              borderRadius: 12,
              border: 'none',
              backgroundColor: type === 'expense' ? 'var(--bg-card)' : 'transparent',
              color: type === 'expense' ? '#EF4444' : 'var(--text-secondary)',
              fontWeight: 700,
              fontSize: 14,
              cursor: 'pointer',
              boxShadow: type === 'expense' ? 'var(--shadow-sm)' : 'none',
              transition: 'all 0.15s ease'
            }}
          >
            Expense
          </button>
          <button
            type="button"
            onClick={() => {
              setType('income');
              const cat = categories.find(c => c.type === 'income');
              if (cat) setSelectedCategoryId(cat.id);
            }}
            style={{
              flex: 1,
              height: 38,
              borderRadius: 12,
              border: 'none',
              backgroundColor: type === 'income' ? 'var(--bg-card)' : 'transparent',
              color: type === 'income' ? '#10B981' : 'var(--text-secondary)',
              fontWeight: 700,
              fontSize: 14,
              cursor: 'pointer',
              boxShadow: type === 'income' ? 'var(--shadow-sm)' : 'none',
              transition: 'all 0.15s ease'
            }}
          >
            Income
          </button>
        </div>

        {/* Huge Amount Display (Screen 3) */}
        <div style={{ textAlign: 'center', padding: '10px 0' }}>
          <div
            style={{
              fontSize: 44,
              fontWeight: 800,
              color: type === 'income' ? 'var(--accent-income)' : 'var(--text-primary)',
              letterSpacing: -1
            }}
          >
            {currencySymbol} {amountStr}
          </div>
        </div>

        {/* Title / Description Field */}
        <input
          type="text"
          placeholder="Merchant / Description (e.g. Starbucks)"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          style={{
            width: '100%',
            height: 44,
            borderRadius: 14,
            border: '1px solid var(--border-color)',
            backgroundColor: 'var(--bg-card)',
            color: 'var(--text-primary)',
            padding: '0 14px',
            fontSize: 14,
            fontWeight: 500,
            marginBottom: 12,
            outline: 'none'
          }}
        />

        {/* Numeric Keypad Grid (Screen 3) */}
        <div className="keypad-grid" style={{ margin: '8px 0 16px 0' }}>
          {['1', '2', '3', '4', '5', '6', '7', '8', '9', '.', '0', 'backspace'].map((key) => (
            <button
              key={key}
              type="button"
              className="keypad-btn"
              onClick={() => handleKeyPress(key)}
            >
              {key === 'backspace' ? <Delete size={20} /> : key}
            </button>
          ))}
        </div>

        {/* Form Fields Card (Screen 3) */}
        <div className="card" style={{ padding: '4px 16px', marginBottom: 20 }}>
          {/* Category */}
          <div
            onClick={() => setShowCategoryPicker(true)}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '12px 0',
              borderBottom: '1px solid var(--border-subtle)',
              cursor: 'pointer'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, color: 'var(--text-secondary)', fontSize: 14 }}>
              <Tag size={18} />
              <span>Category</span>
            </div>
            <span style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-primary)' }}>
              {selectedCategory?.name || 'Select Category'} &gt;
            </span>
          </div>

          {/* Date */}
          <div
            onClick={() => setShowDatePicker(true)}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '12px 0',
              borderBottom: '1px solid var(--border-subtle)',
              cursor: 'pointer'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, color: 'var(--text-secondary)', fontSize: 14 }}>
              <Calendar size={18} />
              <span>Date</span>
            </div>
            <span style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-primary)' }}>
              {date} &gt;
            </span>
          </div>

          {/* Time */}
          <div
            onClick={() => setShowDatePicker(true)}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '12px 0',
              borderBottom: '1px solid var(--border-subtle)',
              cursor: 'pointer'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, color: 'var(--text-secondary)', fontSize: 14 }}>
              <Clock size={18} />
              <span>Time</span>
            </div>
            <span style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-primary)' }}>
              {time} &gt;
            </span>
          </div>

          {/* Payment Method */}
          <div
            onClick={() => setShowPaymentPicker(true)}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '12px 0',
              borderBottom: '1px solid var(--border-subtle)',
              cursor: 'pointer'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, color: 'var(--text-secondary)', fontSize: 14 }}>
              <CreditCard size={18} />
              <span>Payment method</span>
            </div>
            <span style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-primary)' }}>
              {paymentMethod} &gt;
            </span>
          </div>

          {/* Notes */}
          <div
            onClick={() => setShowNotesModal(true)}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '12px 0',
              cursor: 'pointer'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, color: 'var(--text-secondary)', fontSize: 14 }}>
              <FileText size={18} />
              <span>Notes</span>
            </div>
            <span style={{ fontSize: 14, fontWeight: 500, color: 'var(--text-muted)', maxWidth: 180, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {notes || 'Add a note...'} &gt;
            </span>
          </div>
        </div>

        {/* Save Button (Screen 3) */}
        <button
          className="btn-primary"
          onClick={handleSubmit}
          disabled={isSaving || parseFloat(amountStr) <= 0}
        >
          {isSaving ? 'Saving...' : 'Save'}
        </button>

        {/* Sub-modals */}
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

        {/* Payment Method Sheet */}
        {showPaymentPicker && (
          <div className="modal-overlay" onClick={() => setShowPaymentPicker(false)}>
            <div className="bottom-sheet" onClick={(e) => e.stopPropagation()}>
              <h3 style={{ fontSize: 18, fontWeight: 700, marginBottom: 16 }}>Select Payment Method</h3>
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
                      height: 48,
                      borderRadius: 14,
                      border: '1px solid var(--border-color)',
                      backgroundColor: paymentMethod === pm ? 'var(--primary-light)' : 'var(--bg-card)',
                      color: paymentMethod === pm ? 'var(--primary)' : 'var(--text-primary)',
                      fontWeight: paymentMethod === pm ? 700 : 500,
                      fontSize: 15,
                      cursor: 'pointer'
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
