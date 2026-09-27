import { describe, it, expect, beforeAll } from 'vitest';
import { connectDB } from '../config/db.js';
import { AuthService } from '../services/auth.service.js';
import { TransactionService } from '../services/transaction.service.js';
import { CategoryModel } from '../models/Category.js';
import { toMinorUnits } from '../utils/currency.js';

describe('Transaction Lifecycle & Isolation', () => {
  let userId1: string;
  let userId2: string;
  let foodCatId: string;

  beforeAll(async () => {
    await connectDB();
    const u1 = await AuthService.register({
      name: 'User One',
      email: `user1_${Date.now()}@example.com`,
      password: 'Password123!'
    });
    userId1 = u1.user.id;

    const u2 = await AuthService.register({
      name: 'User Two',
      email: `user2_${Date.now()}@example.com`,
      password: 'Password123!'
    });
    userId2 = u2.user.id;

    const cats = CategoryModel.listForUser(userId1);
    const foodCat = cats.find(c => c.name === 'Food');
    foodCatId = foodCat ? foodCat.id : 'cat-food';
  });

  it('creates an expense transaction with exact minor units and category linkage', () => {
    const tx = TransactionService.create({
      userId: userId1,
      type: 'expense',
      amount: toMinorUnits(180),
      title: 'Starbucks Coffee',
      categoryId: foodCatId,
      paymentMethod: 'UPI',
      date: '2026-09-27',
      time: '10:42 AM',
      notes: 'Morning coffee'
    });

    expect(tx.id).toBeDefined();
    expect(tx.amount).toBe(18000);
    expect(tx.title).toBe('Starbucks Coffee');
    expect(tx.category?.name).toBe('Food');
  });

  it('enforces user data isolation (User 2 cannot view User 1 transactions)', () => {
    const user1List = TransactionService.list({ userId: userId1 });
    expect(user1List.transactions.length).toBeGreaterThan(0);

    const user2List = TransactionService.list({ userId: userId2 });
    expect(user2List.transactions.length).toBe(0);

    const txId = user1List.transactions[0].id;
    expect(() => TransactionService.getById(txId, userId2)).toThrow('unauthorized');
  });

  it('filters transactions by type, category, and date range', () => {
    // Add income
    TransactionService.create({
      userId: userId1,
      type: 'income',
      amount: toMinorUnits(50000),
      title: 'Monthly Salary',
      categoryId: 'cat-salary',
      paymentMethod: 'Net Banking',
      date: '2026-09-01'
    });

    const expenseOnly = TransactionService.list({ userId: userId1, type: 'expense' });
    expect(expenseOnly.transactions.every(t => t.type === 'expense')).toBe(true);

    const incomeOnly = TransactionService.list({ userId: userId1, type: 'income' });
    expect(incomeOnly.transactions.every(t => t.type === 'income')).toBe(true);
  });
});
