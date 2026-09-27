import React, { useState } from 'react';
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

  return (
    <div className="app-container">
      {/* Sidebar for Desktop */}
      <Sidebar
        activeTab={activeTab}
        onTabChange={onTabChange}
        onAddTransaction={onAddTransaction}
        isOpen={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
        unreadCount={unreadCount}
      />

      {/* Main Content Area */}
      <div className="main-wrapper">
        <TopNavbar
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          onOpenSearch={onOpenSearch}
          onOpenNotifications={onOpenNotifications}
          onAddTransaction={onAddTransaction}
          unreadCount={unreadCount}
        />

        <main className="page-content">
          {children}
        </main>
      </div>
    </div>
  );
};
