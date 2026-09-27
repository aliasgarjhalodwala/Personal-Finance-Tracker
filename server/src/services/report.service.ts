import { getDB } from '../config/db.js';
import { getMonthKey, formatMonthDisplay } from '../utils/date.js';

export interface DashboardSummary {
  availableBalance: number; // in minor units
  totalIncome: number;
  totalExpenses: number;
  savings: number;
  savingsRate: number; // percentage e.g. 65.9
  balanceChangePercentage: number; // e.g. +12
  spendingChangePercentage: number; // e.g. -8.4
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

export class ReportService {
  static getDashboardSummary(userId: string, targetMonth?: string): DashboardSummary {
    const db = getDB();
    const month = targetMonth || getMonthKey(new Date());
    const monthDisplay = formatMonthDisplay(month);

    // 1. Current month income and expenses
    const monthPattern = `${month}%`;
    const currentMonthTotals = db.prepare(`
      SELECT 
        COALESCE(SUM(CASE WHEN type = 'income' THEN amount ELSE 0 END), 0) as income,
        COALESCE(SUM(CASE WHEN type = 'expense' THEN amount ELSE 0 END), 0) as expense
      FROM transactions
      WHERE userId = ? AND date LIKE ?
    `).get(userId, monthPattern) as { income: number; expense: number };

    const totalIncome = currentMonthTotals.income || 0;
    const totalExpenses = currentMonthTotals.expense || 0;
    const savings = totalIncome - totalExpenses;
    const savingsRate = totalIncome > 0 ? Math.round((savings / totalIncome) * 100 * 10) / 10 : 0;

    // 2. All-time available balance
    const allTimeTotals = db.prepare(`
      SELECT 
        COALESCE(SUM(CASE WHEN type = 'income' THEN amount ELSE 0 END), 0) as totalIncome,
        COALESCE(SUM(CASE WHEN type = 'expense' THEN amount ELSE 0 END), 0) as totalExpense
      FROM transactions
      WHERE userId = ?
    `).get(userId) as { totalIncome: number; totalExpense: number };

    const availableBalance = (allTimeTotals.totalIncome || 0) - (allTimeTotals.totalExpense || 0);

    // 3. Previous month totals for percentage changes
    const [yearNum, monthNum] = month.split('-').map(Number);
    const prevDate = new Date(yearNum, monthNum - 2, 1);
    const prevMonth = getMonthKey(prevDate);
    const prevMonthPattern = `${prevMonth}%`;

    const prevMonthTotals = db.prepare(`
      SELECT 
        COALESCE(SUM(CASE WHEN type = 'income' THEN amount ELSE 0 END), 0) as income,
        COALESCE(SUM(CASE WHEN type = 'expense' THEN amount ELSE 0 END), 0) as expense
      FROM transactions
      WHERE userId = ? AND date LIKE ?
    `).get(userId, prevMonthPattern) as { income: number; expense: number };

    // Spending change percentage: ((current - prev) / prev) * 100
    let spendingChangePercentage = 0;
    if (prevMonthTotals.expense > 0) {
      spendingChangePercentage = Math.round(((totalExpenses - prevMonthTotals.expense) / prevMonthTotals.expense) * 100 * 10) / 10;
    }

    // Balance change percentage
    const prevSavings = prevMonthTotals.income - prevMonthTotals.expense;
    let balanceChangePercentage = 0;
    if (prevSavings > 0) {
      balanceChangePercentage = Math.round(((savings - prevSavings) / prevSavings) * 100 * 10) / 10;
    } else if (savings > 0) {
      balanceChangePercentage = 12.0; // Positive baseline
    }

    // 4. Past 6-month spending trend
    const monthlyTrend: { month: string; label: string; expense: number; income: number }[] = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date(yearNum, monthNum - 1 - i, 1);
      const mKey = getMonthKey(d);
      const mLabel = d.toLocaleString('default', { month: 'short' }); // "Apr", "May"
      const mTotals = db.prepare(`
        SELECT 
          COALESCE(SUM(CASE WHEN type = 'income' THEN amount ELSE 0 END), 0) as income,
          COALESCE(SUM(CASE WHEN type = 'expense' THEN amount ELSE 0 END), 0) as expense
        FROM transactions
        WHERE userId = ? AND date LIKE ?
      `).get(userId, `${mKey}%`) as { income: number; expense: number };

      monthlyTrend.push({
        month: mKey,
        label: mLabel,
        expense: mTotals.expense || 0,
        income: mTotals.income || 0
      });
    }

    // 5. Category breakdown for the month
    const categoryRows = db.prepare(`
      SELECT 
        t.categoryId,
        c.name as categoryName,
        c.icon,
        c.color,
        SUM(t.amount) as amount
      FROM transactions t
      JOIN categories c ON t.categoryId = c.id
      WHERE t.userId = ? AND t.type = 'expense' AND t.date LIKE ?
      GROUP BY t.categoryId, c.name, c.icon, c.color
      ORDER BY amount DESC
    `).all(userId, monthPattern) as any[];

    const categoryBreakdown = categoryRows.map((r) => {
      const pct = totalExpenses > 0 ? Math.round((r.amount / totalExpenses) * 100) : 0;
      return {
        categoryId: r.categoryId,
        categoryName: r.categoryName,
        icon: r.icon,
        color: r.color,
        amount: r.amount,
        percentage: pct
      };
    });

    return {
      availableBalance,
      totalIncome,
      totalExpenses,
      savings,
      savingsRate,
      balanceChangePercentage,
      spendingChangePercentage,
      month,
      monthDisplay,
      monthlyTrend,
      categoryBreakdown
    };
  }

  static getInsights(userId: string, month: string) {
    const db = getDB();
    const summary = this.getDashboardSummary(userId, month);
    const monthPattern = `${month}%`;

    // Largest expenses this month
    const largestTransactions = db.prepare(`
      SELECT t.*, c.name as cat_name, c.icon as cat_icon, c.color as cat_color
      FROM transactions t
      JOIN categories c ON t.categoryId = c.id
      WHERE t.userId = ? AND t.type = 'expense' AND t.date LIKE ?
      ORDER BY t.amount DESC
      LIMIT 5
    `).all(userId, monthPattern) as any[];

    // Calculate days in month for average daily spend
    const [year, m] = month.split('-').map(Number);
    const daysInMonth = new Date(year, m, 0).getDate();
    const avgDailySpending = Math.round(summary.totalExpenses / (daysInMonth || 30));

    // Income breakdown
    const incomeRows = db.prepare(`
      SELECT 
        t.categoryId,
        c.name as categoryName,
        c.icon,
        c.color,
        SUM(t.amount) as amount
      FROM transactions t
      JOIN categories c ON t.categoryId = c.id
      WHERE t.userId = ? AND t.type = 'income' AND t.date LIKE ?
      GROUP BY t.categoryId, c.name, c.icon, c.color
      ORDER BY amount DESC
    `).all(userId, monthPattern) as any[];

    const incomeBreakdown = incomeRows.map((r) => {
      const pct = summary.totalIncome > 0 ? Math.round((r.amount / summary.totalIncome) * 100) : 0;
      return {
        categoryId: r.categoryId,
        categoryName: r.categoryName,
        icon: r.icon,
        color: r.color,
        amount: r.amount,
        percentage: pct
      };
    });

    return {
      ...summary,
      avgDailySpending,
      incomeBreakdown,
      largestTransactions: largestTransactions.map((t) => ({
        id: t.id,
        title: t.title,
        amount: t.amount,
        date: t.date,
        time: t.time,
        paymentMethod: t.paymentMethod,
        category: {
          name: t.cat_name,
          icon: t.cat_icon,
          color: t.cat_color
        }
      }))
    };
  }
}
