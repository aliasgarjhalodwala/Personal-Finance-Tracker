import React, { useState, useEffect, useCallback } from 'react';
import { AppLayout } from './components/layout/AppLayout';
import { NavTab } from './components/layout/Sidebar';
import { HomeScreen } from './screens/HomeScreen';
import { TransactionsScreen } from './screens/TransactionsScreen';
import { BudgetsScreen } from './screens/BudgetsScreen';
import { InsightsScreen } from './screens/InsightsScreen';
import { CategoriesScreen } from './screens/CategoriesScreen';
import { ProfileScreen } from './screens/ProfileScreen';
import { AuthScreen } from './screens/AuthScreen';
import { AddTransactionModal } from './components/transactions/AddTransactionModal';
import { TransactionDetailModal } from './components/transactions/TransactionDetailModal';
import { GlobalSearchModal } from './components/search/GlobalSearchModal';
import { NotificationsModal } from './components/layout/NotificationsModal';
import { useAuth } from './context/AuthContext';
import { useToast } from './context/ToastContext';
import { Transaction, Category, Budget, DashboardSummary, InsightsData } from './types';
import { transactionsApi } from './api/transactions';
import { categoriesApi } from './api/categories';
import { budgetsApi } from './api/budgets';
import { reportsApi } from './api/reports';
import { notificationsApi } from './api/notifications';
import { getMonthKey } from './utils/date';
import { Wallet } from 'lucide-react';
import confetti from 'canvas-confetti';

export const App: React.FC = () => {
  const { isAuthenticated, isLoading: isAuthLoading } = useAuth();
  const { success, error } = useToast();

  const [activeTab, setActiveTab] = useState<NavTab>('dashboard');
  const [activeMonth, setActiveMonth] = useState<string>(() => getMonthKey(new Date()));

  // Application Data States
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [budgets, setBudgets] = useState<Budget[]>([]);
  const [dashboardSummary, setDashboardSummary] = useState<DashboardSummary | null>(null);
  const [insightsData, setInsightsData] = useState<InsightsData | null>(null);
  const [unreadNotifCount, setUnreadNotifCount] = useState<number>(0);
  const [isLoadingData, setIsLoadingData] = useState<boolean>(false);

  // Active Modals
  const [showAddTransaction, setShowAddTransaction] = useState(false);
  const [addTransactionType, setAddTransactionType] = useState<'expense' | 'income'>('expense');
  const [editingTransaction, setEditingTransaction] = useState<Transaction | null>(null);
  const [selectedTransactionDetail, setSelectedTransactionDetail] = useState<Transaction | null>(null);
  const [showSearchModal, setShowSearchModal] = useState(false);
  const [showNotificationsModal, setShowNotificationsModal] = useState(false);

  // Keyboard shortcut for Search (⌘K / Ctrl+K)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setShowSearchModal((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Load All Financial Data
  const loadData = useCallback(async (month: string = activeMonth) => {
    if (!isAuthenticated) return;
    setIsLoadingData(true);
    try {
      const [txList, catList, budgetList, summary, insights, notifs] = await Promise.all([
        transactionsApi.list({ limit: 100 }),
        categoriesApi.list(),
        budgetsApi.list(month),
        reportsApi.getDashboard(month),
        reportsApi.getInsights(month),
        notificationsApi.getUnreadCount()
      ]);

      setTransactions(txList);
      setCategories(catList);
      setBudgets(budgetList);
      setDashboardSummary(summary);
      setInsightsData(insights);
      setUnreadNotifCount(notifs.unreadCount || 0);
    } catch (err: any) {
      console.error('Data load error:', err);
    } finally {
      setIsLoadingData(false);
    }
  }, [isAuthenticated, activeMonth]);

  useEffect(() => {
    if (isAuthenticated) {
      loadData(activeMonth);
    }
  }, [isAuthenticated, activeMonth, loadData]);

  // Handle Month Switching
  const handleMonthChange = (newMonth: string) => {
    setActiveMonth(newMonth);
    loadData(newMonth);
  };

  // Transaction Operations
  const handleSaveTransaction = async (data: any) => {
    try {
      if (editingTransaction) {
        await transactionsApi.update(editingTransaction.id, data);
        success('Transaction updated successfully');
      } else {
        await transactionsApi.create(data);
        success('Transaction recorded!');
        if (data.type === 'income') {
          confetti({ particleCount: 40, spread: 60, origin: { y: 0.7 } });
        }
      }
      setShowAddTransaction(false);
      setEditingTransaction(null);
      await loadData();
    } catch (err: any) {
      error(err.message || 'Failed to save transaction');
    }
  };

  const handleDeleteTransaction = async (id: string) => {
    try {
      await transactionsApi.delete(id);
      success('Transaction deleted');
      setSelectedTransactionDetail(null);
      await loadData();
    } catch (err: any) {
      error(err.message || 'Failed to delete transaction');
    }
  };

  // Budget Operations
  const handleSaveBudget = async (data: any) => {
    try {
      await budgetsApi.create(data);
      success('Budget created!');
      await loadData();
    } catch (err: any) {
      error(err.message || 'Failed to create budget');
    }
  };

  const handleUpdateBudget = async (id: string, updates: any) => {
    try {
      await budgetsApi.update(id, updates);
      success('Budget updated');
      await loadData();
    } catch (err: any) {
      error(err.message || 'Failed to update budget');
    }
  };

  const handleDeleteBudget = async (id: string) => {
    try {
      await budgetsApi.delete(id);
      success('Budget removed');
      await loadData();
    } catch (err: any) {
      error(err.message || 'Failed to delete budget');
    }
  };

  // Category Operations
  const handleCreateCustomCategory = async (name: string, icon: string, color: string, type: 'expense' | 'income') => {
    try {
      const newCat = await categoriesApi.create({ name, icon, color, type });
      setCategories((prev) => [...prev, newCat]);
      success(`Category "${name}" created!`);
    } catch (err: any) {
      error(err.message || 'Failed to create category');
    }
  };

  const handleUpdateCategory = async (id: string, updates: Partial<Category>) => {
    try {
      const updated = await categoriesApi.update(id, updates);
      setCategories((prev) => prev.map(c => c.id === id ? { ...c, ...updated } : c));
      success(`Category updated!`);
      await loadData();
    } catch (err: any) {
      error(err.message || 'Failed to update category');
    }
  };

  const handleDeleteCategory = async (id: string) => {
    try {
      await categoriesApi.delete(id);
      setCategories((prev) => prev.filter(c => c.id !== id));
      success('Category removed');
      await loadData();
    } catch (err: any) {
      error(err.message || 'Failed to remove category');
    }
  };

  if (isAuthLoading) {
    return (
      <div className="boot-screen">
        <div className="boot-mark">
          <Wallet size={26} strokeWidth={2.3} />
        </div>
        <div className="boot-text">Opening your workspace…</div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <AuthScreen />;
  }

  return (
    <AppLayout
      activeTab={activeTab}
      onTabChange={(tab) => setActiveTab(tab)}
      onAddTransaction={() => {
        setEditingTransaction(null);
        setAddTransactionType('expense');
        setShowAddTransaction(true);
      }}
      onOpenSearch={() => setShowSearchModal(true)}
      onOpenNotifications={() => setShowNotificationsModal(true)}
      unreadCount={unreadNotifCount}
    >
      {/* Tab Screens */}
      {activeTab === 'dashboard' && (
        <HomeScreen
          summary={dashboardSummary}
          recentTransactions={transactions}
          budgets={budgets}
          activeMonth={activeMonth}
          onSeeAllTransactions={() => setActiveTab('transactions')}
          onSelectTransaction={(tx) => setSelectedTransactionDetail(tx)}
          onBalanceCardClick={() => setActiveTab('insights')}
          onNavigateTab={(tab) => setActiveTab(tab)}
          onAddTransaction={(type) => {
            setEditingTransaction(null);
            setAddTransactionType(type);
            setShowAddTransaction(true);
          }}
          isLoading={isLoadingData}
        />
      )}

      {activeTab === 'transactions' && (
        <TransactionsScreen
          transactions={transactions}
          onSelectTransaction={(tx) => setSelectedTransactionDetail(tx)}
          onOpenSearch={() => setShowSearchModal(true)}
          onAddNew={() => {
            setEditingTransaction(null);
            setAddTransactionType('expense');
            setShowAddTransaction(true);
          }}
          isLoading={isLoadingData}
        />
      )}

      {activeTab === 'budgets' && (
        <BudgetsScreen
          budgets={budgets}
          categories={categories}
          activeMonth={activeMonth}
          onMonthChange={handleMonthChange}
          onSaveBudget={handleSaveBudget}
          onUpdateBudget={handleUpdateBudget}
          onDeleteBudget={handleDeleteBudget}
          isLoading={isLoadingData}
        />
      )}

      {activeTab === 'insights' && (
        <InsightsScreen
          insights={insightsData}
          activeMonth={activeMonth}
          onMonthChange={handleMonthChange}
          onOpenSearch={() => setShowSearchModal(true)}
          isLoading={isLoadingData}
        />
      )}

      {activeTab === 'categories' && (
        <CategoriesScreen
          categories={categories}
          transactions={transactions}
          onCreateCategory={handleCreateCustomCategory}
          onUpdateCategory={handleUpdateCategory}
          onDeleteCategory={handleDeleteCategory}
          isLoading={isLoadingData}
        />
      )}

      {activeTab === 'profile' && (
        <ProfileScreen />
      )}

      {/* Add / Edit Transaction Modal */}
      {(showAddTransaction || editingTransaction) && (
        <AddTransactionModal
          categories={categories}
          initialData={editingTransaction}
          initialType={addTransactionType}
          onClose={() => {
            setShowAddTransaction(false);
            setEditingTransaction(null);
            setAddTransactionType('expense');
          }}
          onSave={handleSaveTransaction}
          onCreateCustomCategory={handleCreateCustomCategory}
        />
      )}

      {/* Transaction Detail Modal */}
      {selectedTransactionDetail && (
        <TransactionDetailModal
          transaction={selectedTransactionDetail}
          onClose={() => setSelectedTransactionDetail(null)}
          onEdit={(tx) => {
            setSelectedTransactionDetail(null);
            setEditingTransaction(tx);
          }}
          onDelete={handleDeleteTransaction}
        />
      )}

      {/* Global Search Modal */}
      {showSearchModal && (
        <GlobalSearchModal
          categories={categories}
          onClose={() => setShowSearchModal(false)}
          onSelectTransaction={(tx) => {
            setShowSearchModal(false);
            setSelectedTransactionDetail(tx);
          }}
        />
      )}

      {/* Notifications Modal */}
      {showNotificationsModal && (
        <NotificationsModal
          onClose={() => setShowNotificationsModal(false)}
          onRefreshUnread={loadData}
        />
      )}
    </AppLayout>
  );
};
