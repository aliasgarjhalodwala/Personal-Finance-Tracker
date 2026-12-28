import React, { useEffect, useState } from 'react';
import { Menu, Search, Bell, Plus, ChevronRight } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import type { NavTab } from './Sidebar';

interface TopNavbarProps {
  activeTab: NavTab;
  onOpenMobileMenu: () => void;
  onOpenSearch: () => void;
  onOpenNotifications: () => void;
  onAddTransaction: () => void;
  onOpenProfile: () => void;
  unreadCount?: number;
}

const TAB_TITLES: Record<NavTab, string> = {
  dashboard: 'Overview',
  transactions: 'Transactions',
  budgets: 'Budgets',
  insights: 'Insights',
  categories: 'Categories',
  profile: 'Settings'
};

export const TopNavbar: React.FC<TopNavbarProps> = ({
  activeTab,
  onOpenMobileMenu,
  onOpenSearch,
  onOpenNotifications,
  onAddTransaction,
  onOpenProfile,
  unreadCount = 0
}) => {
  const { user } = useAuth();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const scroller = document.querySelector('.main-wrapper');
    if (!scroller) return;
    const onScroll = () => setScrolled(scroller.scrollTop > 8);
    onScroll();
    scroller.addEventListener('scroll', onScroll, { passive: true });
    return () => scroller.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header className={`top-navbar ${scrolled ? 'scrolled' : ''}`}>
      <div className="topbar-left">
        <button
          onClick={onOpenMobileMenu}
          className="mobile-menu-btn"
          aria-label="Open navigation menu"
        >
          <Menu size={19} />
        </button>

        <div className="topbar-crumb">
          <span className="topbar-crumb-root">Workspace</span>
          <ChevronRight size={13} />
          <span className="topbar-crumb-current">{TAB_TITLES[activeTab]}</span>
        </div>
      </div>

      <div className="topbar-right">
        <button
          onClick={onOpenSearch}
          className="top-search-trigger"
          title="Search transactions (⌘K)"
        >
          <Search size={15} />
          <span>Search anything…</span>
          <kbd>⌘K</kbd>
        </button>

        <button
          onClick={onOpenNotifications}
          className="topbar-icon-btn"
          aria-label="Notifications"
        >
          <Bell size={16} />
          {unreadCount > 0 && <span className="topbar-dot" />}
        </button>

        <div className="topbar-divider" />

        <button
          className="topbar-avatar-btn icon-ghost"
          onClick={onOpenProfile}
          title="Open settings"
          aria-label="Open settings"
          style={{ padding: 2 }}
        >
          <span className="avatar avatar-sm">
            {user?.avatar ? (
              <img src={user.avatar} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            ) : (
              user?.name?.charAt(0)?.toUpperCase() || 'U'
            )}
          </span>
        </button>

        <button className="btn-primary top-add-btn" onClick={onAddTransaction}>
          <Plus size={15} strokeWidth={2.5} />
          <span>New entry</span>
        </button>
      </div>
    </header>
  );
};
