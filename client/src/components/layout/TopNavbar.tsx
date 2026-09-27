import React from 'react';
import { Menu, Search, Bell, Plus } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

interface TopNavbarProps {
  onOpenMobileMenu: () => void;
  onOpenSearch: () => void;
  onOpenNotifications: () => void;
  onAddTransaction: () => void;
  unreadCount?: number;
}

export const TopNavbar: React.FC<TopNavbarProps> = ({
  onOpenMobileMenu,
  onOpenSearch,
  onOpenNotifications,
  onAddTransaction,
  unreadCount = 0
}) => {
  const { user } = useAuth();

  const now = new Date();
  const dateFormatted = now.toLocaleDateString('en-GB', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  });

  return (
    <header className="top-navbar">
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0, flex: '1 1 auto' }}>
        {/* Mobile menu trigger */}
        <button
          onClick={onOpenMobileMenu}
          className="mobile-menu-btn"
          style={{
            background: 'none',
            border: 'none',
            color: 'var(--text-primary)',
            cursor: 'pointer',
            padding: 4,
            display: 'none',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0
          }}
          aria-label="Open navigation menu"
        >
          <Menu size={22} />
        </button>

        <div style={{ minWidth: 0, overflow: 'hidden' }}>
          <div
            style={{
              fontSize: 15,
              fontWeight: 800,
              color: 'var(--text-primary)',
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis'
            }}
          >
            Welcome, {user?.name || 'User'}
          </div>
          <div
            className="top-navbar-date"
            style={{
              fontSize: 11,
              color: 'var(--text-muted)',
              fontWeight: 500,
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis'
            }}
          >
            {dateFormatted}
          </div>
        </div>
      </div>

      {/* Right Controls */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}>
        {/* Global Search Bar Button (Desktop: Expanded bar, Mobile: Compact icon button) */}
        <button
          onClick={onOpenSearch}
          className="top-search-trigger"
          style={{
            height: 38,
            padding: '0 12px',
            borderRadius: 'var(--radius-md)',
            border: '1px solid var(--border-color)',
            backgroundColor: 'var(--bg-input)',
            color: 'var(--text-muted)',
            fontSize: 13,
            fontWeight: 500,
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            cursor: 'pointer'
          }}
          title="Search transactions (⌘K)"
        >
          <Search size={16} />
          <span className="top-search-label">Search...</span>
          <kbd
            className="top-search-kbd"
            style={{
              fontSize: 10,
              padding: '2px 5px',
              borderRadius: 4,
              backgroundColor: 'var(--bg-card)',
              border: '1px solid var(--border-color)',
              color: 'var(--text-secondary)'
            }}
          >
            ⌘K
          </kbd>
        </button>

        {/* Notifications Bell */}
        <button
          onClick={onOpenNotifications}
          style={{
            width: 38,
            height: 38,
            borderRadius: 'var(--radius-md)',
            border: '1px solid var(--border-color)',
            backgroundColor: 'var(--bg-card)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'var(--text-primary)',
            cursor: 'pointer',
            position: 'relative',
            flexShrink: 0
          }}
          aria-label="Notifications"
        >
          <Bell size={17} />
          {unreadCount > 0 && (
            <span
              style={{
                position: 'absolute',
                top: 7,
                right: 7,
                width: 7,
                height: 7,
                backgroundColor: '#EF4444',
                borderRadius: '50%'
              }}
            />
          )}
        </button>

        {/* Add Transaction Button */}
        <button
          className="btn-primary"
          onClick={onAddTransaction}
          style={{ height: 38, padding: '0 12px', fontSize: 13, flexShrink: 0 }}
        >
          <Plus size={16} strokeWidth={2.5} />
          <span className="top-add-btn-label">New Entry</span>
        </button>
      </div>
    </header>
  );
};
