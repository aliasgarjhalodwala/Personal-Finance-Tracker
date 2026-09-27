import React from 'react';
import { Sun, Moon, Bell } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';

interface TopHeaderProps {
  unreadCount?: number;
  onNotificationsClick?: () => void;
  onSearchClick?: () => void;
  showSearchOnly?: boolean;
  title?: string;
}

export const TopHeader: React.FC<TopHeaderProps> = ({
  unreadCount = 0,
  onNotificationsClick,
  onSearchClick,
  showSearchOnly = false,
  title
}) => {
  const { user } = useAuth();
  const { resolvedTheme } = useTheme();

  const now = new Date();
  const hour = now.getHours();
  const isMorning = hour >= 5 && hour < 17;
  const greeting = isMorning ? 'Good morning,' : 'Good evening,';

  // Format date e.g. "Wed, 27 Sep 2026"
  const dateFormatted = now.toLocaleDateString('en-GB', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  });

  if (title) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 0 16px 0' }}>
        <h1 style={{ fontSize: 24, fontWeight: 700, margin: 0, color: 'var(--text-primary)' }}>{title}</h1>
        {onSearchClick && (
          <button
            onClick={onSearchClick}
            style={{
              width: 40,
              height: 40,
              borderRadius: 20,
              border: '1px solid var(--border-color)',
              backgroundColor: 'var(--bg-card)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'var(--text-primary)',
              cursor: 'pointer'
            }}
          >
            <Bell size={18} />
          </button>
        )}
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '8px 0 16px 0' }}>
      <div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <span style={{ fontSize: 13, color: 'var(--text-secondary)', fontWeight: 500 }}>{greeting}</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 2 }}>
          <h1 style={{ fontSize: 22, fontWeight: 800, margin: 0, color: 'var(--text-primary)' }}>
            {user?.name || 'Ali'}
          </h1>
          {isMorning ? (
            <span style={{ fontSize: 18 }}>☀️</span>
          ) : (
            <Moon size={18} style={{ color: '#818CF8' }} />
          )}
        </div>
        <div style={{ fontSize: 12, color: 'var(--text-muted)', fontWeight: 500, marginTop: 2 }}>
          {dateFormatted}
        </div>
      </div>

      <button
        onClick={onNotificationsClick}
        style={{
          width: 44,
          height: 44,
          borderRadius: 22,
          border: '1px solid var(--border-color)',
          backgroundColor: 'var(--bg-card)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: 'var(--text-primary)',
          cursor: 'pointer',
          position: 'relative'
        }}
      >
        <Bell size={19} />
        {unreadCount > 0 && (
          <span
            style={{
              position: 'absolute',
              top: 10,
              right: 11,
              width: 8,
              height: 8,
              backgroundColor: '#EF4444',
              borderRadius: '50%'
            }}
          />
        )}
      </button>
    </div>
  );
};
