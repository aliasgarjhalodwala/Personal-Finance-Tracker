export interface DefaultCategoryDef {
  id: string;
  name: string;
  type: 'expense' | 'income';
  icon: string;
  color: string;
  isSystem: boolean;
}

export const DEFAULT_CATEGORIES: DefaultCategoryDef[] = [
  // Expense Categories
  { id: 'cat-food', name: 'Food', type: 'expense', icon: 'utensils', color: '#EA580C', isSystem: true },
  { id: 'cat-transport', name: 'Transport', type: 'expense', icon: 'car', color: '#3B82F6', isSystem: true },
  { id: 'cat-shopping', name: 'Shopping', type: 'expense', icon: 'shopping-bag', color: '#F97316', isSystem: true },
  { id: 'cat-bills', name: 'Bills', type: 'expense', icon: 'file-text', color: '#6366F1', isSystem: true },
  { id: 'cat-entertainment', name: 'Entertainment', type: 'expense', icon: 'gamepad-2', color: '#EC4899', isSystem: true },
  { id: 'cat-health', name: 'Health', type: 'expense', icon: 'heart-pulse', color: '#EF4444', isSystem: true },
  { id: 'cat-education', name: 'Education', type: 'expense', icon: 'graduation-cap', color: '#10B981', isSystem: true },
  { id: 'cat-rent', name: 'Rent', type: 'expense', icon: 'home', color: '#8B5CF6', isSystem: true },
  { id: 'cat-expense-other', name: 'Other', type: 'expense', icon: 'more-horizontal', color: '#64748B', isSystem: true },

  // Income Categories
  { id: 'cat-salary', name: 'Salary', type: 'income', icon: 'wallet', color: '#10B981', isSystem: true },
  { id: 'cat-freelance', name: 'Freelance', type: 'income', icon: 'laptop', color: '#06B6D4', isSystem: true },
  { id: 'cat-business', name: 'Business', type: 'income', icon: 'building', color: '#3B82F6', isSystem: true },
  { id: 'cat-investment', name: 'Investment', type: 'income', icon: 'trending-up', color: '#8B5CF6', isSystem: true },
  { id: 'cat-gift', name: 'Gift', type: 'income', icon: 'gift', color: '#EC4899', isSystem: true },
  { id: 'cat-income-other', name: 'Other Income', type: 'income', icon: 'more-horizontal', color: '#64748B', isSystem: true }
];

export const PAYMENT_METHODS = [
  'UPI',
  'Cash',
  'Card',
  'Net Banking',
  'Wallet',
  'Other'
] as const;

export const SUPPORTED_CURRENCIES = [
  { code: 'INR', symbol: '₹', name: 'Indian Rupee' },
  { code: 'USD', symbol: '$', name: 'US Dollar' },
  { code: 'EUR', symbol: '€', name: 'Euro' },
  { code: 'GBP', symbol: '£', name: 'British Pound' },
  { code: 'AED', symbol: 'د.إ', name: 'UAE Dirham' },
  { code: 'SGD', symbol: 'S$', name: 'Singapore Dollar' }
] as const;
