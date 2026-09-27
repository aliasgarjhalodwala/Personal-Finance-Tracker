import React from 'react';
import {
  LayoutDashboard,
  ReceiptText,
  Landmark,
  BarChart3,
  Tag,
  User,
  LogOut,
  Plus,
  Sun,
  Moon,
  Wallet
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { useCurrency } from '../../context/CurrencyContext';

export type NavTab = 'dashboard' | 'transactions' | 'budgets' | 'insights' | 'categories' | 'profile';

interface SidebarProps {
  activeTab: NavTab;
  onTabChange: (tab: NavTab) => void;
  onAddTransaction: () => void;
  isOpen?: boolean;
  onClose?: () => void;
  unreadCount?: number;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  onTabChange,
  onAddTransaction,
  isOpen = false,
  onClose
}) => {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { currencySymbol } = useCurrency();

  const navItems = [
    { id: 'dashboard' as NavTab, label: 'Dashboard', icon: LayoutDashboard },
    { id: 'transactions' as NavTab, label: 'Transactions', icon: ReceiptText },
    { id: 'budgets' as NavTab, label: 'Budgets', icon: Landmark },
    { id: 'insights' as NavTab, label: 'Analytics & Insights', icon: BarChart3 },
    { id: 'categories' as NavTab, label: 'Categories', icon: Tag },
    { id: 'profile' as NavTab, label: 'Profile & Settings', icon: User }
  ];

  return (
    <>
      {/* Mobile backdrop */}
      {isOpen && (
        <div
          onClick={onClose}
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(0, 0, 0, 0.5)',
            zIndex: 35
          }}
        />
      )}

      <aside className={`sidebar ${isOpen ? 'open' : ''}`}>
        {/* Brand Header */}
        <div className="sidebar-header">
          <div className="sidebar-brand">
            <div
              style={{
                width: 38,
                height: 38,
                borderRadius: 12,
                backgroundColor: 'var(--primary)',
                color: '#FFFFFF',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
            >
              <Wallet size={20} strokeWidth={2.4} />
            </div>
            <div>
              <div style={{ fontSize: 16, fontWeight: 800, lineHeight: 1.2 }}>Personal Finance</div>
              <div style={{ fontSize: 11, fontWeight: 600, color: 'var(--text-muted)' }}>Expense Tracker</div>
            </div>
          </div>
        </div>

        {/* Quick Action Button */}
        <div style={{ padding: '16px 14px 4px 14px' }}>
          <button
            className="btn-primary"
            onClick={onAddTransaction}
            style={{ width: '100%', height: 42, fontSize: 13, gap: 6 }}
          >
            <Plus size={16} strokeWidth={2.5} />
            <span>Add Transaction</span>
          </button>
        </div>

        {/* Navigation Links */}
        <nav className="sidebar-nav">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                className={`sidebar-link ${isActive ? 'active' : ''}`}
                onClick={() => {
                  onTabChange(item.id);
                  if (onClose) onClose();
                }}
              >
                <Icon size={18} strokeWidth={isActive ? 2.4 : 2} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* User Card & Settings Footer */}
        <div className="sidebar-footer">
          {/* Theme & Currency Controls */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 4px' }}>
            <button
              onClick={toggleTheme}
              style={{
                background: 'none',
                border: 'none',
                color: 'var(--text-secondary)',
                fontSize: 12,
                fontWeight: 600,
                display: 'flex',
                alignItems: 'center',
                gap: 6,
                cursor: 'pointer'
              }}
            >
              {theme === 'dark' ? <Moon size={15} style={{ color: '#818CF8' }} /> : <Sun size={15} style={{ color: '#F59E0B' }} />}
              <span style={{ textTransform: 'capitalize' }}>{theme} Mode</span>
            </button>

            <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-muted)' }}>
              {currencySymbol} {user?.currency || 'INR'}
            </span>
          </div>

          {/* User profile row */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              padding: '8px 10px',
              borderRadius: 'var(--radius-md)',
              backgroundColor: 'var(--bg-card-subtle)'
            }}
          >
            <div
              style={{
                width: 32,
                height: 32,
                borderRadius: 16,
                backgroundColor: 'var(--primary)',
                color: '#FFFFFF',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: 13,
                fontWeight: 700
              }}
            >
              {user?.name?.charAt(0) || 'U'}
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontSize: 13, fontWeight: 700, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {user?.name || 'User'}
              </div>
              <div style={{ fontSize: 11, color: 'var(--text-muted)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {user?.email || ''}
              </div>
            </div>
            <button
              onClick={logout}
              title="Log Out"
              style={{
                background: 'none',
                border: 'none',
                color: 'var(--text-muted)',
                cursor: 'pointer',
                padding: 4
              }}
            >
              <LogOut size={16} />
            </button>
          </div>
        </div>
      </aside>
    </>
  );
};
