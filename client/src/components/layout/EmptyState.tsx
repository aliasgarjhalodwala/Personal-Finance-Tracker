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
    <div className="empty-state">
      <div className="empty-state-art">
        {icon || (
          <>
            <FileText size={42} style={{ color: 'var(--text-muted)', strokeWidth: 1.5 }} />
            <div className="empty-state-badge">
              <Search size={15} strokeWidth={2.4} />
            </div>
          </>
        )}
      </div>

      <h2 className="empty-state-title">{title}</h2>
      <p className="empty-state-text">{description}</p>

      {onAction && (
        <button className="btn-primary" onClick={onAction} style={{ minWidth: 180 }}>
          {buttonText}
        </button>
      )}
    </div>
  );
};
