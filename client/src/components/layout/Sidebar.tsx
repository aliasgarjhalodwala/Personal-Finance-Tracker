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
  Wallet,
  Sparkles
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
  const { resolvedTheme, toggleTheme } = useTheme();
  const { currencySymbol } = useCurrency();

  const navItems = [
    { id: 'dashboard' as NavTab, label: 'Overview', icon: LayoutDashboard },
    { id: 'transactions' as NavTab, label: 'Transactions', icon: ReceiptText },
    { id: 'budgets' as NavTab, label: 'Budgets', icon: Landmark },
    { id: 'insights' as NavTab, label: 'Insights', icon: BarChart3 },
    { id: 'categories' as NavTab, label: 'Categories', icon: Tag },
    { id: 'profile' as NavTab, label: 'Settings', icon: User }
  ];

  return (
    <>
      {isOpen && <div className="mobile-backdrop" onClick={onClose} aria-hidden="true" />}

      <aside className={`sidebar ${isOpen ? 'open' : ''}`} aria-label="Primary navigation">
        <div className="sidebar-header">
          <div className="sidebar-brand">
            <div className="brand-mark">
              <Wallet size={19} strokeWidth={2.3} />
            </div>
            <div className="brand-copy">
              <span className="brand-name">Personal Finance</span>
              <span className="brand-tag">Private workspace</span>
            </div>
          </div>
        </div>

        <div className="sidebar-add-wrap">
          <button className="btn-primary sidebar-add-btn" onClick={onAddTransaction}>
            <Plus size={16} strokeWidth={2.4} />
            <span>New transaction</span>
            <kbd>N</kbd>
          </button>
        </div>

        <div className="sidebar-section-label">Workspace</div>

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
                aria-current={isActive ? 'page' : undefined}
              >
                <Icon size={17} strokeWidth={isActive ? 2.2 : 1.9} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="sidebar-tip">
          <div className="sidebar-tip-icon">
            <Sparkles size={14} />
          </div>
          <div className="sidebar-tip-title">A calmer way to spend</div>
          <div className="sidebar-tip-text">
            Every rupee accounted for. Your data stays private in this workspace.
          </div>
        </div>

        <div className="sidebar-footer">
          <div className="sidebar-utilities">
            <button className="theme-toggle" onClick={toggleTheme} title="Toggle appearance">
              {resolvedTheme === 'dark' ? <Moon size={13} /> : <Sun size={13} />}
              <span>{resolvedTheme === 'dark' ? 'Dark' : 'Light'} mode</span>
            </button>
            <span className="currency-pill">
              {currencySymbol} {user?.currency || 'INR'}
            </span>
          </div>

          <div className="sidebar-user">
            <div className="avatar avatar-sm">
              {user?.avatar ? (
                <img src={user.avatar} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              ) : (
                user?.name?.charAt(0)?.toUpperCase() || 'U'
              )}
            </div>
            <div className="sidebar-user-info">
              <div className="sidebar-user-name">{user?.name || 'User'}</div>
              <div className="sidebar-user-email">{user?.email || ''}</div>
            </div>
            <button className="icon-ghost" onClick={logout} title="Log out" aria-label="Log out">
              <LogOut size={15} />
            </button>
          </div>
        </div>
      </aside>
    </>
  );
};
