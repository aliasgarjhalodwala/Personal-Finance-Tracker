export interface User {
  id: string;
  name: string;
  email: string;
  avatar?: string | null;
  currency: string;
  language: string;
  notificationsEnabled: boolean;
  budgetAlertThreshold: number;
  createdAt: string;
  updatedAt: string;
}

export interface Category {
  id: string;
  userId?: string | null;
  name: string;
  icon: string;
  color: string;
  type: 'expense' | 'income';
  isSystem: boolean;
  isDeleted: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Transaction {
  id: string;
  userId: string;
  type: 'expense' | 'income';
  amount: number; // Stored in minor units (paise)
  title: string;
  categoryId: string;
  paymentMethod: string;
  date: string; // YYYY-MM-DD
  time?: string;
  notes?: string;
  tags: string[];
  receiptUrl?: string;
  isRecurring: boolean;
  createdAt: string;
  updatedAt: string;
  category?: Category;
}

export interface Budget {
  id: string;
  userId: string;
  categoryId: string;
  amount: number; // minor units
  month: string; // YYYY-MM
  alertThreshold: number;
  createdAt: string;
  updatedAt: string;
  category?: Category;
  spent?: number;
  remaining?: number;
  percentage?: number;
  status?: 'healthy' | 'approaching' | 'exceeded';
}

export interface AppNotification {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: 'budget_warning' | 'budget_exceeded' | 'system' | 'reminder';
  read: boolean;
  data?: any;
  createdAt: string;
}

export interface DashboardSummary {
  availableBalance: number;
  totalIncome: number;
  totalExpenses: number;
  savings: number;
  savingsRate: number;
  balanceChangePercentage: number;
  spendingChangePercentage: number;
  month: string;
  monthDisplay: string;
  monthlyTrend: { month: string; label: string; expense: number; income: number }[];
  categoryBreakdown: {
    categoryId: string;
    categoryName: string;
    icon: string;
    color: string;
    amount: number;
    percentage: number;
  }[];
}

export interface InsightsData extends DashboardSummary {
  avgDailySpending: number;
  incomeBreakdown: {
    categoryId: string;
    categoryName: string;
    icon: string;
    color: string;
    amount: number;
    percentage: number;
  }[];
  largestTransactions: {
    id: string;
    title: string;
    amount: number;
    date: string;
    time?: string;
    paymentMethod: string;
    category: {
      name: string;
      icon: string;
      color: string;
    };
  }[];
}
