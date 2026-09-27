import { describe, it, expect, beforeAll } from 'vitest';
import { connectDB } from '../config/db.js';
import { AuthService } from '../services/auth.service.js';
import { BudgetService } from '../services/budget.service.js';
import { TransactionService } from '../services/transaction.service.js';
import { toMinorUnits } from '../utils/currency.js';

describe('Budget Calculations & Thresholds', () => {
  let userId: string;

  beforeAll(async () => {
    await connectDB();
    const u = await AuthService.register({
      name: 'Budget Test User',
      email: `budget_${Date.now()}@example.com`,
      password: 'Password123!'
    });
    userId = u.user.id;
  });

  it('calculates spent amount, remaining amount, and percentage accurately', () => {
    // 1. Create budget of ₹4,000 for Food in 2026-09
    const budget = BudgetService.create({
      userId,
      categoryId: 'cat-food',
      amount: toMinorUnits(4000),
      month: '2026-09',
      alertThreshold: 80
    });

    expect(budget.amount).toBe(400000);
    expect(budget.spent).toBe(0);
    expect(budget.remaining).toBe(400000);
    expect(budget.percentage).toBe(0);
    expect(budget.status).toBe('healthy');

    // 2. Add ₹2,850 food expense
    TransactionService.create({
      userId,
      type: 'expense',
      amount: toMinorUnits(2850),
      title: 'Groceries & Dining',
      categoryId: 'cat-food',
      date: '2026-09-10'
    });

    // 3. Re-fetch budget
    const updated = BudgetService.getById(budget.id, userId);
    expect(updated.spent).toBe(285000);
    expect(updated.remaining).toBe(115000);
    expect(updated.percentage).toBe(71); // 2850/4000 = 71.25% rounded to 71%
    expect(updated.status).toBe('healthy');
  });

  it('marks budget as exceeded when spending exceeds 100%', () => {
    // Create Entertainment budget of ₹2,000
    const budget = BudgetService.create({
      userId,
      categoryId: 'cat-entertainment',
      amount: toMinorUnits(2000),
      month: '2026-09',
      alertThreshold: 80
    });

    // Add ₹2,100 entertainment expense
    TransactionService.create({
      userId,
      type: 'expense',
      amount: toMinorUnits(2100),
      title: 'Weekend concert tickets',
      categoryId: 'cat-entertainment',
      date: '2026-09-15'
    });

    const updated = BudgetService.getById(budget.id, userId);
    expect(updated.spent).toBe(210000);
    expect(updated.percentage).toBe(105);
    expect(updated.status).toBe('exceeded');
  });
});
