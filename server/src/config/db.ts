import Database from 'better-sqlite3';
import path from 'path';
import fs from 'fs';
import mongoose from 'mongoose';
import { env } from './env.js';
import { DEFAULT_CATEGORIES } from './constants.js';

let sqliteDb: any = null;
let isMongoConnected = false;

export async function connectDB() {
  // 1. Try connecting to MongoDB if configured
  if (env.MONGODB_URI && env.MONGODB_URI !== 'memory') {
    try {
      const mongoPromise = mongoose.connect(env.MONGODB_URI, {
        serverSelectionTimeoutMS: 2000
      });
      await mongoPromise;
      isMongoConnected = true;
      console.log(' Successfully connected to MongoDB at', env.MONGODB_URI);
      return;
    } catch (err) {
      console.log('ℹ️ Standard MongoDB connection timed out or not available. Using high-performance embedded database storage.');
    }
  }

  // 2. Initialize embedded SQLite relational & document store
  const dbDir = path.dirname(path.resolve(env.SQLITE_DB_PATH));
  if (!fs.existsSync(dbDir)) {
    fs.mkdirSync(dbDir, { recursive: true });
  }

  sqliteDb = new Database(path.resolve(env.SQLITE_DB_PATH));
  sqliteDb.pragma('journal_mode = WAL');
  sqliteDb.pragma('foreign_keys = ON');

  initSQLiteTables(sqliteDb);
  console.log(` Database initialized successfully at ${env.SQLITE_DB_PATH}`);
}

function initSQLiteTables(db: any) {
  // Users Table
  db.exec(`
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

    CREATE TABLE IF NOT EXISTS categories (
      id TEXT PRIMARY KEY,
      userId TEXT,
      name TEXT NOT NULL,
      icon TEXT NOT NULL,
      color TEXT NOT NULL,
      type TEXT NOT NULL CHECK(type IN ('expense', 'income')),
      isSystem INTEGER DEFAULT 0,
      isDeleted INTEGER DEFAULT 0,
      createdAt TEXT NOT NULL,
      updatedAt TEXT NOT NULL,
      FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS transactions (
      id TEXT PRIMARY KEY,
      userId TEXT NOT NULL,
      type TEXT NOT NULL CHECK(type IN ('expense', 'income')),
      amount INTEGER NOT NULL, -- Stored in minor units (paise)
      title TEXT NOT NULL,
      categoryId TEXT NOT NULL,
      paymentMethod TEXT DEFAULT 'UPI',
      date TEXT NOT NULL, -- YYYY-MM-DD
      time TEXT,          -- HH:mm or HH:mm AM/PM
      notes TEXT,
      tags TEXT,          -- JSON array string
      receiptUrl TEXT,
      isRecurring INTEGER DEFAULT 0,
      createdAt TEXT NOT NULL,
      updatedAt TEXT NOT NULL,
      FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY (categoryId) REFERENCES categories(id)
    );

    CREATE TABLE IF NOT EXISTS budgets (
      id TEXT PRIMARY KEY,
      userId TEXT NOT NULL,
      categoryId TEXT NOT NULL,
      amount INTEGER NOT NULL, -- Stored in minor units (paise)
      month TEXT NOT NULL,     -- YYYY-MM
      alertThreshold INTEGER DEFAULT 80,
      createdAt TEXT NOT NULL,
      updatedAt TEXT NOT NULL,
      FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY (categoryId) REFERENCES categories(id) ON DELETE CASCADE
    );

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

    CREATE TABLE IF NOT EXISTS audit_logs (
      id TEXT PRIMARY KEY,
      userId TEXT,
      action TEXT NOT NULL,
      details TEXT,
      timestamp TEXT NOT NULL
    );

    -- Query Optimization Indexes
    CREATE INDEX IF NOT EXISTS idx_transactions_user_date ON transactions(userId, date DESC);
    CREATE INDEX IF NOT EXISTS idx_transactions_user_category ON transactions(userId, categoryId);
    CREATE INDEX IF NOT EXISTS idx_transactions_user_type ON transactions(userId, type);
    CREATE INDEX IF NOT EXISTS idx_budgets_user_month ON budgets(userId, month);
    CREATE INDEX IF NOT EXISTS idx_notifications_user_read ON notifications(userId, read, createdAt DESC);
    CREATE INDEX IF NOT EXISTS idx_categories_user ON categories(userId, isDeleted);
  `);

  // Seed default system categories if missing
  const insertCatStmt = db.prepare(`
    INSERT OR IGNORE INTO categories (id, userId, name, icon, color, type, isSystem, isDeleted, createdAt, updatedAt)
    VALUES (@id, NULL, @name, @icon, @color, @type, 1, 0, datetime('now'), datetime('now'))
  `);

  const tx = db.transaction(() => {
    for (const cat of DEFAULT_CATEGORIES) {
      insertCatStmt.run(cat);
    }
  });
  tx();
}

export function getDB(): any {
  if (!sqliteDb) {
    const dbDir = path.dirname(path.resolve(env.SQLITE_DB_PATH));
    if (!fs.existsSync(dbDir)) {
      fs.mkdirSync(dbDir, { recursive: true });
    }
    sqliteDb = new Database(path.resolve(env.SQLITE_DB_PATH));
    sqliteDb.pragma('journal_mode = WAL');
    sqliteDb.pragma('foreign_keys = ON');
    initSQLiteTables(sqliteDb);
  }
  return sqliteDb;
}

export function isMongo(): boolean {
  return isMongoConnected;
}
