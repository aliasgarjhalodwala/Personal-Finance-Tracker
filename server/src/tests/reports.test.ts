import { describe, it, expect, beforeAll } from 'vitest';
import { connectDB } from '../config/db.js';
import { AuthService } from '../services/auth.service.js';
import { TransactionService } from '../services/transaction.service.js';
import { ReportService } from '../services/report.service.js';
import { toMinorUnits } from '../utils/currency.js';

describe('Report & Analytics Engine', () => {
  let userId: string;

  beforeAll(async () => {
    await connectDB();
    const u = await AuthService.register({
      name: 'Analytics User',
      email: `report_${Date.now()}@example.com`,
      password: 'Password123!'
    });
    userId = u.user.id;

    // Income
    TransactionService.create({
      userId,
      type: 'income',
      amount: toMinorUnits(65000),
      title: 'Salary & Freelance',
      categoryId: 'cat-salary',
      date: '2026-09-01'
    });

    // Expenses
    TransactionService.create({
      userId,
      type: 'expense',
      amount: toMinorUnits(12000),
      title: 'Rent',
      categoryId: 'cat-rent',
      date: '2026-09-02'
    });

    TransactionService.create({
      userId,
      type: 'expense',
      amount: toMinorUnits(2850),
      title: 'Food',
      categoryId: 'cat-food',
      date: '2026-09-05'
    });
  });

  it('aggregates dashboard totals accurately', () => {
    const summary = ReportService.getDashboardSummary(userId, '2026-09');
    expect(summary.totalIncome).toBe(6500000);
    expect(summary.totalExpenses).toBe(1485000);
    expect(summary.savings).toBe(5015000);
    expect(summary.savingsRate).toBeGreaterThan(70);
    expect(summary.categoryBreakdown.length).toBe(2);
  });
});
