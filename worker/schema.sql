-- Cloudflare D1 Database Schema for Personal Expense Tracker
-- Execute locally: npx wrangler d1 execute expense-tracker-db --local --file=./schema.sql
-- Execute remote:  npx wrangler d1 execute expense-tracker-db --remote --file=./schema.sql

-- 1. Users Table
CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  passwordHash TEXT NOT NULL,
  avatar TEXT,
  currency TEXT DEFAULT 'INR',
  language TEXT DEFAULT 'en',
  notificationsEnabled INTEGER DEFAULT 1,
  budgetAlertThreshold INTEGER DEFAULT 80,
  createdAt TEXT NOT NULL,
  updatedAt TEXT NOT NULL
);

-- 2. Categories Table
CREATE TABLE IF NOT EXISTS categories (
  id TEXT PRIMARY KEY,
  userId TEXT,
  name TEXT NOT NULL,
  icon TEXT NOT NULL,
  color TEXT NOT NULL,
  type TEXT NOT NULL, -- 'expense' | 'income'
  isSystem INTEGER DEFAULT 0,
  isDeleted INTEGER DEFAULT 0,
  createdAt TEXT NOT NULL,
  updatedAt TEXT NOT NULL,
  FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE
);

-- 3. Transactions Table (All monetary values in minor units, e.g., paise)
CREATE TABLE IF NOT EXISTS transactions (
  id TEXT PRIMARY KEY,
  userId TEXT NOT NULL,
  categoryId TEXT NOT NULL,
  amount INTEGER NOT NULL, -- Stored in minor units (paise/cents)
  type TEXT NOT NULL,      -- 'expense' | 'income'
  title TEXT NOT NULL,
  paymentMethod TEXT,     -- 'UPI' | 'Card' | 'Cash' | 'Net Banking' | 'Other'
  date TEXT NOT NULL,      -- YYYY-MM-DD
  time TEXT,               -- HH:mm or HH:mm AM/PM
  notes TEXT,
  tags TEXT,               -- JSON array string
  receiptUrl TEXT,
  isRecurring INTEGER DEFAULT 0,
  createdAt TEXT NOT NULL,
  updatedAt TEXT NOT NULL,
  FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (categoryId) REFERENCES categories(id)
);

-- 4. Budgets Table
CREATE TABLE IF NOT EXISTS budgets (
  id TEXT PRIMARY KEY,
  userId TEXT NOT NULL,
  categoryId TEXT NOT NULL,
  amount INTEGER NOT NULL, -- Stored in minor units (paise/cents)
  month TEXT NOT NULL,     -- YYYY-MM
  alertThreshold INTEGER DEFAULT 80,
  createdAt TEXT NOT NULL,
  updatedAt TEXT NOT NULL,
  FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (categoryId) REFERENCES categories(id) ON DELETE CASCADE
);

-- 5. Notifications Table
CREATE TABLE IF NOT EXISTS notifications (
  id TEXT PRIMARY KEY,
  userId TEXT NOT NULL,
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  type TEXT NOT NULL, -- 'budget_warning' | 'budget_exceeded' | 'system' | 'reminder'
  read INTEGER DEFAULT 0,
  data TEXT,          -- JSON object
  createdAt TEXT NOT NULL,
  FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE
);

-- 6. Audit Logs Table
CREATE TABLE IF NOT EXISTS audit_logs (
  id TEXT PRIMARY KEY,
  userId TEXT,
  action TEXT NOT NULL,
  details TEXT,
  timestamp TEXT NOT NULL
);

-- 7. Query Optimization Indexes
CREATE INDEX IF NOT EXISTS idx_transactions_user_date ON transactions(userId, date DESC);
CREATE INDEX IF NOT EXISTS idx_transactions_user_category ON transactions(userId, categoryId);
CREATE INDEX IF NOT EXISTS idx_transactions_user_type ON transactions(userId, type);
CREATE INDEX IF NOT EXISTS idx_budgets_user_month ON budgets(userId, month);
CREATE INDEX IF NOT EXISTS idx_notifications_user_read ON notifications(userId, read, createdAt DESC);
CREATE INDEX IF NOT EXISTS idx_categories_user ON categories(userId, isDeleted);

-- 8. Seed Standard System Default Categories
INSERT OR IGNORE INTO categories (id, userId, name, icon, color, type, isSystem, isDeleted, createdAt, updatedAt) VALUES
('cat-food', NULL, 'Food & Dining', 'utensils', '#EA580C', 'expense', 1, 0, datetime('now'), datetime('now')),
('cat-transport', NULL, 'Transportation', 'car', '#3B82F6', 'expense', 1, 0, datetime('now'), datetime('now')),
('cat-bills', NULL, 'Bills & Utilities', 'file-text', '#6366F1', 'expense', 1, 0, datetime('now'), datetime('now')),
('cat-shopping', NULL, 'Shopping', 'shopping-bag', '#F97316', 'expense', 1, 0, datetime('now'), datetime('now')),
('cat-entertainment', NULL, 'Entertainment', 'film', '#EC4899', 'expense', 1, 0, datetime('now'), datetime('now')),
('cat-health', NULL, 'Health & Fitness', 'heart-pulse', '#EF4444', 'expense', 1, 0, datetime('now'), datetime('now')),
('cat-education', NULL, 'Education', 'graduation-cap', '#8B5CF6', 'expense', 1, 0, datetime('now'), datetime('now')),
('cat-salary', NULL, 'Salary', 'briefcase', '#10B981', 'income', 1, 0, datetime('now'), datetime('now')),
('cat-freelance', NULL, 'Freelance', 'laptop', '#06B6D4', 'income', 1, 0, datetime('now'), datetime('now')),
('cat-investment', NULL, 'Investment', 'trending-up', '#14B8A6', 'income', 1, 0, datetime('now'), datetime('now')),
('cat-gift', NULL, 'Gift', 'gift', '#EC4899', 'income', 1, 0, datetime('now'), datetime('now')),
('cat-other', NULL, 'Other Expense', 'more-horizontal', '#64748B', 'expense', 1, 0, datetime('now'), datetime('now')),
('cat-other-income', NULL, 'Other Income', 'more-horizontal', '#10B981', 'income', 1, 0, datetime('now'), datetime('now'));
