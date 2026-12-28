import React, { useEffect, useRef, useState } from 'react';
import { Sidebar, NavTab } from './Sidebar';
import { TopNavbar } from './TopNavbar';
import { BottomNav } from './BottomNav';

interface AppLayoutProps {
  activeTab: NavTab;
  onTabChange: (tab: NavTab) => void;
  onAddTransaction: () => void;
  onOpenSearch: () => void;
  onOpenNotifications: () => void;
  unreadCount?: number;
  children: React.ReactNode;
}

export const AppLayout: React.FC<AppLayoutProps> = ({
  activeTab,
  onTabChange,
  onAddTransaction,
  onOpenSearch,
  onOpenNotifications,
  unreadCount = 0,
  children
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const mainRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (mainRef.current) mainRef.current.scrollTop = 0;
  }, [activeTab]);

  return (
    <div className="app-container">
      <Sidebar
        activeTab={activeTab}
        onTabChange={onTabChange}
        onAddTransaction={onAddTransaction}
        isOpen={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
        unreadCount={unreadCount}
      />

      <div className="main-wrapper" ref={mainRef}>
        <TopNavbar
          activeTab={activeTab}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          onOpenSearch={onOpenSearch}
          onOpenNotifications={onOpenNotifications}
          onAddTransaction={onAddTransaction}
          onOpenProfile={() => onTabChange('profile')}
          unreadCount={unreadCount}
        />

        <main className="page-content" key={activeTab}>
          {children}
        </main>
      </div>

      <BottomNav
        activeTab={activeTab}
        onTabChange={onTabChange}
        onAddClick={onAddTransaction}
      />
    </div>
  );
};
