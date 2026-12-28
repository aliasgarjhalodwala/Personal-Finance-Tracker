import React, { useState } from 'react';
import { X, Edit3, Trash2, CreditCard, FileText, Calendar, ArrowUpRight, ArrowDownLeft } from 'lucide-react';
import { Transaction } from '../../types';
import { CategoryIcon } from '../ui/CategoryIcon';
import { useCurrency } from '../../context/CurrencyContext';
import { formatDateLabel, getCurrentTimeString } from '../../utils/date';

interface TransactionDetailModalProps {
  transaction: Transaction;
  onClose: () => void;
  onEdit: (tx: Transaction) => void;
  onDelete: (id: string) => Promise<void>;
}

export const TransactionDetailModal: React.FC<TransactionDetailModalProps> = ({
  transaction,
  onClose,
  onEdit,
  onDelete
}) => {
  const { format } = useCurrency();
  const [isDeleting, setIsDeleting] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const isIncome = transaction.type === 'income';

  const handleDelete = async () => {
    try {
      setIsDeleting(true);
      await onDelete(transaction.id);
      onClose();
    } catch {
      setIsDeleting(false);
    }
  };

  return (
    <>
    <div className="modal-overlay" onClick={onClose}>
      <div
        className="modal-dialog"
        role="dialog"
        aria-modal="true"
        aria-label="Transaction details"
        onClick={(e) => e.stopPropagation()}
        style={{ maxWidth: 440 }}
      >
        <div className="modal-head" style={{ marginBottom: 16 }}>
          <span className="eyebrow" style={{ marginBottom: 0 }}>Transaction details</span>

          <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
            <button
              type="button"
              onClick={() => onEdit(transaction)}
              className="icon-ghost"
              title="Edit transaction"
              aria-label="Edit transaction"
            >
              <Edit3 size={16} />
            </button>
            <button
              type="button"
              onClick={onClose}
              className="modal-close"
              title="Close"
              aria-label="Close"
            >
              <X size={16} />
            </button>
          </div>
        </div>

        <div className="detail-hero">
          <CategoryIcon
            name={transaction.title}
            icon={transaction.category?.icon}
            color={transaction.category?.color || (isIncome ? '#3f8f6b' : '#8b8d97')}
            size={26}
          />

          <h2 className="detail-hero-title">{transaction.title}</h2>

          <div className="detail-hero-meta">
            <span className={`chip ${isIncome ? 'chip-income' : 'chip-expense'}`}>
              {isIncome ? <ArrowUpRight size={11} /> : <ArrowDownLeft size={11} />}
              {transaction.type}
            </span>
            <span>{transaction.category?.name || 'Uncategorized'}</span>
          </div>

          <div className={`detail-hero-amount ${isIncome ? 'income' : ''}`}>
            {isIncome ? '+' : '−'}{format(transaction.amount)}
          </div>
        </div>

        <div className="detail-rows" style={{ marginTop: 14 }}>
          <div className="detail-row">
            <span className="detail-row-label">
              <Calendar size={15} />
              Date & time
            </span>
            <span className="detail-row-value">
              {formatDateLabel(transaction.date)} · {transaction.time || getCurrentTimeString()}
            </span>
          </div>

          <div className="detail-row">
            <span className="detail-row-label">
              <CreditCard size={15} />
              Paid with
            </span>
            <span className="detail-row-value">
              {transaction.paymentMethod || 'UPI'}
            </span>
          </div>

          <div className="detail-row">
            <span className="detail-row-label">
              <FileText size={15} />
              Note
            </span>
            <span className={`detail-row-value ${!transaction.notes ? 'muted' : ''}`} style={{ maxWidth: '64%' }}>
              {transaction.notes || 'No note added'}
            </span>
          </div>
        </div>

        <div className="split-actions">
          <button
            className="btn-secondary grow"
            onClick={() => onEdit(transaction)}
          >
            <Edit3 size={15} />
            <span>Edit</span>
          </button>

          <button className="btn-danger" onClick={() => setShowConfirm(true)}>
            <Trash2 size={15} />
            <span>Delete</span>
          </button>
        </div>

      </div>
    </div>

    {showConfirm && (
      <div className="confirm-overlay" onClick={() => setShowConfirm(false)}>
        <div
          className="confirm-dialog"
          role="alertdialog"
          aria-modal="true"
          aria-label="Confirm delete transaction"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="confirm-icon">
            <Trash2 size={20} />
          </div>
          <h3 className="confirm-title">Delete this transaction?</h3>
          <p className="confirm-text">
            “{transaction.title}” will be permanently removed. This can’t be undone.
          </p>
          <div style={{ display: 'flex', gap: 10 }}>
            <button
              type="button"
              onClick={() => setShowConfirm(false)}
              className="btn-secondary"
              style={{ flex: 1 }}
            >
              Keep it
            </button>
            <button
              type="button"
              onClick={handleDelete}
              disabled={isDeleting}
              className="btn-primary"
              style={{ flex: 1, backgroundColor: 'var(--accent-danger)' }}
            >
              {isDeleting ? 'Deleting…' : 'Delete'}
            </button>
          </div>
        </div>
      </div>
    )}
    </>
  );
};
