import React from 'react';
import { FileText, Search } from 'lucide-react';

interface EmptyStateProps {
  title?: string;
  description?: string;
  buttonText?: string;
  onAction?: () => void;
  icon?: React.ReactNode;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  title = 'No transactions yet',
  description = 'Start by adding your first transaction to track your expenses.',
  buttonText = 'Add transaction',
  onAction,
  icon
}) => {
  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        textAlign: 'center',
        padding: '60px 20px',
        height: '100%',
        minHeight: 400
      }}
    >
      {/* Illustrated Document Icon (Screen 10) */}
      <div
        style={{
          width: 120,
          height: 120,
          borderRadius: 24,
          backgroundColor: 'var(--bg-input)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          position: 'relative',
          marginBottom: 28
        }}
      >
        {icon || (
          <>
            <FileText size={56} style={{ color: '#94A3B8', strokeWidth: 1.5 }} />
            <div
              style={{
                position: 'absolute',
                bottom: 24,
                right: 24,
                width: 36,
                height: 36,
                borderRadius: '50%',
                backgroundColor: 'var(--bg-card)',
                boxShadow: '0 4px 8px rgba(0,0,0,0.1)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#3B82F6'
              }}
            >
              <Search size={18} strokeWidth={2.5} />
            </div>
          </>
        )}
      </div>

      <h2 style={{ fontSize: 20, fontWeight: 700, marginBottom: 8, color: 'var(--text-primary)' }}>
        {title}
      </h2>
      <p style={{ fontSize: 14, color: 'var(--text-secondary)', maxWidth: 260, lineHeight: 1.5, marginBottom: 32 }}>
        {description}
      </p>

      {onAction && (
        <button
          className="btn-primary"
          onClick={onAction}
          style={{ maxWidth: 220 }}
        >
          {buttonText}
        </button>
      )}
    </div>
  );
};
