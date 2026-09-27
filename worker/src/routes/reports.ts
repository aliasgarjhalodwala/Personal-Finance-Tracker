import { Hono } from 'hono';
import { Env } from '../types';
import { authMiddleware } from '../middlewares/auth';

export const reportRoutes = new Hono<{ Bindings: Env }>();
reportRoutes.use('*', authMiddleware);

// Dashboard Summary
reportRoutes.get('/dashboard', async (c) => {
  const user = c.get('user');
  const month = c.req.query('month') || new Date().toISOString().slice(0, 7);

  // 1. Total Lifetime Income & Expenses for Available Balance
  const lifetimeRes = await c.env.DB.prepare(`
    SELECT
      COALESCE(SUM(CASE WHEN type = 'income' THEN amount ELSE 0 END), 0) as totalIncome,
      COALESCE(SUM(CASE WHEN type = 'expense' THEN amount ELSE 0 END), 0) as totalExpenses
    FROM transactions
    WHERE userId = ?
  `).bind(user.id).first() as any;

  const availableBalance = (lifetimeRes?.totalIncome || 0) - (lifetimeRes?.totalExpenses || 0);

  // 2. Active Month Income & Expenses
  const monthRes = await c.env.DB.prepare(`
    SELECT
      COALESCE(SUM(CASE WHEN type = 'income' THEN amount ELSE 0 END), 0) as totalIncome,
      COALESCE(SUM(CASE WHEN type = 'expense' THEN amount ELSE 0 END), 0) as totalExpenses
    FROM transactions
    WHERE userId = ? AND date LIKE ?
  `).bind(user.id, `${month}%`).first() as any;

  const totalIncome = monthRes?.totalIncome || 0;
  const totalExpenses = monthRes?.totalExpenses || 0;

  // 3. Category Breakdown for current month
  const { results: catBreakdown } = await c.env.DB.prepare(`
    SELECT
      t.categoryId,
      c.name as categoryName,
      c.icon,
      c.color,
      SUM(t.amount) as amount
    FROM transactions t
    LEFT JOIN categories c ON t.categoryId = c.id
    WHERE t.userId = ? AND t.type = 'expense' AND t.date LIKE ?
    GROUP BY t.categoryId
    ORDER BY amount DESC
  `).bind(user.id, `${month}%`).all();

  const totalExp = totalExpenses || 1;
  const enrichedCategories = catBreakdown.map((r: any) => ({
    categoryId: r.categoryId,
    categoryName: r.categoryName || 'Other',
    icon: r.icon || 'more-horizontal',
    color: r.color || '#64748B',
    amount: r.amount,
    percentage: Math.round((r.amount / totalExp) * 100)
  }));

  // 4. 6-Month Cash Flow Trend
  const monthlyTrend: any[] = [];
  const now = new Date();
  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const mKey = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    const mLabel = d.toLocaleString('default', { month: 'short' });

    const mData = await c.env.DB.prepare(`
      SELECT
        COALESCE(SUM(CASE WHEN type = 'income' THEN amount ELSE 0 END), 0) as income,
        COALESCE(SUM(CASE WHEN type = 'expense' THEN amount ELSE 0 END), 0) as expense
      FROM transactions
      WHERE userId = ? AND date LIKE ?
    `).bind(user.id, `${mKey}%`).first() as any;

    monthlyTrend.push({
      month: mKey,
      label: mLabel,
      expense: mData?.expense || 0,
      income: mData?.income || 0
    });
  }

  return c.json({
    availableBalance,
    totalIncome,
    totalExpenses,
    balanceChangePercentage: 0,
    spendingChangePercentage: 0,
    categoryBreakdown: enrichedCategories,
    monthlyTrend
  });
});

// Insights Analytics
reportRoutes.get('/insights', async (c) => {
  const user = c.get('user');
  const month = c.req.query('month') || new Date().toISOString().slice(0, 7);

  // Month totals
  const monthRes = await c.env.DB.prepare(`
    SELECT
      COALESCE(SUM(CASE WHEN type = 'income' THEN amount ELSE 0 END), 0) as totalIncome,
      COALESCE(SUM(CASE WHEN type = 'expense' THEN amount ELSE 0 END), 0) as totalExpenses,
      COUNT(*) as count
    FROM transactions
    WHERE userId = ? AND date LIKE ?
  `).bind(user.id, `${month}%`).first() as any;

  const totalIncome = monthRes?.totalIncome || 0;
  const totalExpenses = monthRes?.totalExpenses || 0;

  // Days in month
  const [y, m] = month.split('-').map(Number);
  const daysInMonth = new Date(y, m, 0).getDate();
  const avgDailySpending = Math.round(totalExpenses / (daysInMonth || 30));
  const savingsRate = totalIncome > 0
    ? Math.max(0, Math.round(((totalIncome - totalExpenses) / totalIncome) * 100))
    : 0;

  // Category breakdown for expenses
  const { results: catBreakdown } = await c.env.DB.prepare(`
    SELECT
      t.categoryId,
      c.name as categoryName,
      c.icon,
      c.color,
      SUM(t.amount) as amount
    FROM transactions t
    LEFT JOIN categories c ON t.categoryId = c.id
    WHERE t.userId = ? AND t.type = 'expense' AND t.date LIKE ?
    GROUP BY t.categoryId
    ORDER BY amount DESC
  `).bind(user.id, `${month}%`).all();

  const totalExp = totalExpenses || 1;
  const enrichedBreakdown = catBreakdown.map((r: any) => ({
    categoryId: r.categoryId,
    categoryName: r.categoryName || 'Other',
    icon: r.icon || 'more-horizontal',
    color: r.color || '#64748B',
    amount: r.amount,
    percentage: Math.round((r.amount / totalExp) * 100)
  }));

  // 6-Month Trend
  const monthlyTrend: any[] = [];
  const now = new Date();
  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const mKey = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    const mLabel = d.toLocaleString('default', { month: 'short' });

    const mData = await c.env.DB.prepare(`
      SELECT
        COALESCE(SUM(CASE WHEN type = 'income' THEN amount ELSE 0 END), 0) as income,
        COALESCE(SUM(CASE WHEN type = 'expense' THEN amount ELSE 0 END), 0) as expense
      FROM transactions
      WHERE userId = ? AND date LIKE ?
    `).bind(user.id, `${mKey}%`).first() as any;

    monthlyTrend.push({
      month: mKey,
      label: mLabel,
      expense: mData?.expense || 0,
      income: mData?.income || 0
    });
  }

  return c.json({
    availableBalance: totalIncome - totalExpenses,
    totalIncome,
    totalExpenses,
    spendingChangePercentage: 0,
    avgDailySpending,
    savingsRate,
    categoryBreakdown: enrichedBreakdown,
    monthlyTrend
  });
});
