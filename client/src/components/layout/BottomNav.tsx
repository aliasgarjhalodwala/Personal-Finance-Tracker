import React from 'react';
import { Home, ReceiptText, Plus, Landmark, BarChart3 } from 'lucide-react';

export type NavTab = 'home' | 'transactions' | 'budgets' | 'insights' | 'profile';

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
    <div className="bottom-nav">
      <button
        className={`nav-item ${activeTab === 'home' ? 'active' : ''}`}
        onClick={() => onTabChange('home')}
      >
        <Home size={22} strokeWidth={activeTab === 'home' ? 2.5 : 2} />
        <span>Home</span>
      </button>

      <button
        className={`nav-item ${activeTab === 'transactions' ? 'active' : ''}`}
        onClick={() => onTabChange('transactions')}
      >
        <ReceiptText size={22} strokeWidth={activeTab === 'transactions' ? 2.5 : 2} />
        <span>Transactions</span>
      </button>

      <button
        className="nav-add-btn"
        onClick={onAddClick}
        aria-label="Add transaction"
      >
        <Plus size={26} strokeWidth={2.8} />
      </button>

      <button
        className={`nav-item ${activeTab === 'budgets' ? 'active' : ''}`}
        onClick={() => onTabChange('budgets')}
      >
        <Landmark size={22} strokeWidth={activeTab === 'budgets' ? 2.5 : 2} />
        <span>Budgets</span>
      </button>

      <button
        className={`nav-item ${activeTab === 'insights' ? 'active' : ''}`}
        onClick={() => onTabChange('insights')}
      >
        <BarChart3 size={22} strokeWidth={activeTab === 'insights' ? 2.5 : 2} />
        <span>Insights</span>
      </button>
    </div>
  );
};
