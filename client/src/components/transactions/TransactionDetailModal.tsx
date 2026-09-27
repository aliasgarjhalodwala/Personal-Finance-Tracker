import React, { useState } from 'react';
import { X, Edit3, Trash2, Tag, CreditCard, FileText, Calendar, Clock, ArrowUpRight, ArrowDownLeft } from 'lucide-react';
import { Transaction } from '../../types';
import { CategoryIcon } from '../ui/CategoryIcon';
import { useCurrency } from '../../context/CurrencyContext';
import { formatDateLabel } from '../../utils/date';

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
    <div className="modal-overlay" onClick={onClose}>
      <div
        className="modal-dialog"
        onClick={(e) => e.stopPropagation()}
        style={{
          maxWidth: 500,
          padding: '28px',
          display: 'flex',
          flexDirection: 'column',
          gap: 20
        }}
      >
        {/* Header with Title and Close Button */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <span style={{ fontSize: 13, fontWeight: 700, textTransform: 'uppercase', letterSpacing: 0.5, color: 'var(--text-muted)' }}>
            Transaction Details
          </span>

          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <button
              onClick={() => onEdit(transaction)}
              title="Edit Transaction"
              style={{
                width: 36,
                height: 36,
                borderRadius: 18,
                border: '1px solid var(--border-color)',
                backgroundColor: 'var(--bg-input)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'var(--text-primary)',
                cursor: 'pointer'
              }}
            >
              <Edit3 size={16} />
            </button>

            <button
              onClick={onClose}
              title="Close"
              style={{
                width: 36,
                height: 36,
                borderRadius: 18,
                border: '1px solid var(--border-color)',
                backgroundColor: 'var(--bg-input)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'var(--text-primary)',
                cursor: 'pointer'
              }}
            >
              <X size={16} />
            </button>
          </div>
        </div>

        {/* Hero Amount & Category Card */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            textAlign: 'center',
            padding: '20px 16px',
            borderRadius: 'var(--radius-lg)',
            backgroundColor: 'var(--bg-card-subtle)'
          }}
        >
          <div style={{ transform: 'scale(1.2)', marginBottom: 12 }}>
            <CategoryIcon
              name={transaction.title}
              icon={transaction.category?.icon}
              color={transaction.category?.color || (isIncome ? '#10B981' : '#64748B')}
              size={24}
            />
          </div>

          <h2 style={{ fontSize: 22, fontWeight: 800, color: 'var(--text-primary)', margin: '4px 0 0 0' }}>
            {transaction.title}
          </h2>

          <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 4 }}>
            <span
              style={{
                fontSize: 11,
                fontWeight: 700,
                color: isIncome ? '#10B981' : '#EF4444',
                backgroundColor: isIncome ? 'var(--accent-income-bg)' : 'var(--accent-danger-bg)',
                padding: '2px 8px',
                borderRadius: 6,
                textTransform: 'uppercase'
              }}
            >
              {transaction.type}
            </span>
            <span style={{ fontSize: 13, color: 'var(--text-secondary)', fontWeight: 600 }}>
              {transaction.category?.name || 'Uncategorized'}
            </span>
          </div>

          <div
            style={{
              fontSize: 36,
              fontWeight: 800,
              marginTop: 14,
              color: isIncome ? 'var(--accent-income)' : 'var(--text-primary)',
              letterSpacing: -0.5
            }}
          >
            {isIncome ? '+' : '-'}{format(transaction.amount)}
          </div>
        </div>

        {/* Metadata Breakdown */}
        <div
          className="card"
          style={{
            padding: '4px 16px',
            backgroundColor: 'var(--bg-card)',
            border: '1px solid var(--border-color)'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 0', borderBottom: '1px solid var(--border-subtle)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, color: 'var(--text-secondary)', fontSize: 13, fontWeight: 600 }}>
              <Calendar size={16} />
              <span>Date & Time</span>
            </div>
            <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--text-primary)' }}>
              {formatDateLabel(transaction.date)} • {transaction.time || '10:42 AM'}
            </span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 0', borderBottom: '1px solid var(--border-subtle)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, color: 'var(--text-secondary)', fontSize: 13, fontWeight: 600 }}>
              <CreditCard size={16} />
              <span>Payment Method</span>
            </div>
            <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--text-primary)' }}>
              {transaction.paymentMethod || 'UPI'}
            </span>
          </div>

          <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', padding: '12px 0' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, color: 'var(--text-secondary)', fontSize: 13, fontWeight: 600 }}>
              <FileText size={16} />
              <span>Notes</span>
            </div>
            <span style={{ fontSize: 13, fontWeight: 500, color: 'var(--text-secondary)', maxWidth: '60%', textAlign: 'right' }}>
              {transaction.notes || 'No notes added'}
            </span>
          </div>
        </div>

        {/* Action Buttons Row */}
        <div style={{ display: 'flex', gap: 10 }}>
          <button
            className="btn-secondary"
            onClick={() => onEdit(transaction)}
            style={{ flex: 1, height: 42, fontSize: 13, gap: 6 }}
          >
            <Edit3 size={15} />
            <span>Edit Transaction</span>
          </button>

          <button
            onClick={() => setShowConfirm(true)}
            style={{
              height: 42,
              padding: '0 16px',
              borderRadius: 'var(--radius-md)',
              border: '1px solid #FCA5A5',
              backgroundColor: 'var(--accent-danger-bg)',
              color: '#DC2626',
              fontSize: 13,
              fontWeight: 700,
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              cursor: 'pointer'
            }}
          >
            <Trash2 size={15} />
            <span>Delete</span>
          </button>
        </div>

        {/* Delete Confirmation Modal */}
        {showConfirm && (
          <div
            style={{
              position: 'fixed',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              backgroundColor: 'rgba(0,0,0,0.6)',
              zIndex: 300,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: 20
            }}
          >
            <div
              className="card"
              style={{
                width: '100%',
                maxWidth: 340,
                padding: 24,
                textAlign: 'center',
                boxShadow: 'var(--shadow-xl)'
              }}
            >
              <h3 style={{ fontSize: 18, fontWeight: 800, marginBottom: 8, color: 'var(--text-primary)' }}>
                Delete Transaction?
              </h3>
              <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 20, lineHeight: 1.5 }}>
                Are you sure you want to delete "{transaction.title}"? This action cannot be undone.
              </p>
              <div style={{ display: 'flex', gap: 10 }}>
                <button
                  onClick={() => setShowConfirm(false)}
                  className="btn-secondary"
                  style={{ flex: 1, height: 40 }}
                >
                  Cancel
                </button>
                <button
                  onClick={handleDelete}
                  disabled={isDeleting}
                  style={{
                    flex: 1,
                    height: 40,
                    borderRadius: 'var(--radius-md)',
                    border: 'none',
                    backgroundColor: '#EF4444',
                    color: '#FFFFFF',
                    fontWeight: 700,
                    cursor: 'pointer'
                  }}
                >
                  {isDeleting ? 'Deleting...' : 'Delete'}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
