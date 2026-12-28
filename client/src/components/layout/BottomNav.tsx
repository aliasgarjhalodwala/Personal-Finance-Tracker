import React from 'react';
import { LayoutDashboard, ReceiptText, Plus, Landmark, BarChart3 } from 'lucide-react';
import type { NavTab } from './Sidebar';

interface BottomNavProps {
  activeTab: NavTab;
  onTabChange: (tab: NavTab) => void;
  onAddClick: () => void;
}

export const BottomNav: React.FC<BottomNavProps> = ({
  activeTab,
  onTabChange,
  onAddClick
}) => {
  return (
    <nav className="mobile-bottom-nav" aria-label="Mobile navigation">
      <button
        className={`mobile-nav-item ${activeTab === 'dashboard' ? 'active' : ''}`}
        onClick={() => onTabChange('dashboard')}
      >
        <LayoutDashboard size={19} strokeWidth={activeTab === 'dashboard' ? 2.4 : 1.9} />
        <span>Home</span>
      </button>

      <button
        className={`mobile-nav-item ${activeTab === 'transactions' ? 'active' : ''}`}
        onClick={() => onTabChange('transactions')}
      >
        <ReceiptText size={19} strokeWidth={activeTab === 'transactions' ? 2.4 : 1.9} />
        <span>Activity</span>
      </button>

      <button className="mobile-nav-add" onClick={onAddClick} aria-label="Add transaction">
        <Plus size={23} strokeWidth={2.5} />
      </button>

      <button
        className={`mobile-nav-item ${activeTab === 'budgets' ? 'active' : ''}`}
        onClick={() => onTabChange('budgets')}
      >
        <Landmark size={19} strokeWidth={activeTab === 'budgets' ? 2.4 : 1.9} />
        <span>Budgets</span>
      </button>

      <button
        className={`mobile-nav-item ${activeTab === 'insights' ? 'active' : ''}`}
        onClick={() => onTabChange('insights')}
      >
        <BarChart3 size={19} strokeWidth={activeTab === 'insights' ? 2.4 : 1.9} />
        <span>Insights</span>
      </button>
    </nav>
  );
};
