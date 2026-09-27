import { Hono } from 'hono';
import { Env } from '../types';
import { authMiddleware } from '../middlewares/auth';

export const budgetRoutes = new Hono<{ Bindings: Env }>();
budgetRoutes.use('*', authMiddleware);

// List Budgets for a specific month
budgetRoutes.get('/', async (c) => {
  const user = c.get('user');
  const month = c.req.query('month') || new Date().toISOString().slice(0, 7);

  const { results: budgets } = await c.env.DB.prepare(`
    SELECT b.*,
           c.name as category_name, c.icon as category_icon, c.color as category_color, c.type as category_type
    FROM budgets b
    LEFT JOIN categories c ON b.categoryId = c.id
    WHERE b.userId = ? AND b.month = ?
    ORDER BY b.createdAt DESC
  `).bind(user.id, month).all();

  // Compute spent amount for each budget in minor units
  const enriched = await Promise.all(budgets.map(async (b: any) => {
    const spentRes = await c.env.DB.prepare(`
      SELECT SUM(amount) as total FROM transactions
      WHERE userId = ? AND categoryId = ? AND type = 'expense' AND date LIKE ?
    `).bind(user.id, b.categoryId, `${month}%`).first() as { total: number };

    const spent = spentRes?.total || 0;
    const percentage = b.amount > 0 ? Math.round((spent / b.amount) * 100) : 0;

    return {
      id: b.id,
      userId: b.userId,
      categoryId: b.categoryId,
      amount: b.amount,
      spent,
      percentage,
      month: b.month,
      alertThreshold: b.alertThreshold || 80,
      createdAt: b.createdAt,
      category: b.category_name ? {
        id: b.categoryId,
        name: b.category_name,
        icon: b.category_icon,
        color: b.category_color,
        type: b.category_type
      } : null
    };
  }));

  return c.json(enriched);
});

// Create Budget
budgetRoutes.post('/', async (c) => {
  const user = c.get('user');
  const { categoryId, amountInMinorUnits, month, alertThreshold } = await c.req.json();

  if (!categoryId || amountInMinorUnits === undefined || !month) {
    return c.json({ message: 'Category, amount, and month are required.' }, 400);
  }

  // Check if budget for category & month already exists
  const existing = await c.env.DB.prepare('SELECT id FROM budgets WHERE userId = ? AND categoryId = ? AND month = ?')
    .bind(user.id, categoryId, month)
    .first();

  if (existing) {
    return c.json({ message: 'A budget for this category and month already exists. Please edit the existing budget.' }, 409);
  }

  const id = `bud_${crypto.randomUUID()}`;
  const now = new Date().toISOString();

  await c.env.DB.prepare(`
    INSERT INTO budgets (id, userId, categoryId, amount, month, alertThreshold, createdAt, updatedAt)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `).bind(id, user.id, categoryId, amountInMinorUnits, month, alertThreshold || 80, now, now).run();

  return c.json({
    id,
    userId: user.id,
    categoryId,
    amount: amountInMinorUnits,
    month,
    alertThreshold: alertThreshold || 80,
    createdAt: now
  }, 201);
});

// Update Budget
budgetRoutes.put('/:id', async (c) => {
  const user = c.get('user');
  const id = c.req.param('id');
  const { amountInMinorUnits, alertThreshold } = await c.req.json();
  const now = new Date().toISOString();

  await c.env.DB.prepare(`
    UPDATE budgets
    SET amount = COALESCE(?, amount),
        alertThreshold = COALESCE(?, alertThreshold),
        updatedAt = ?
    WHERE id = ? AND userId = ?
  `).bind(amountInMinorUnits ?? null, alertThreshold ?? null, now, id, user.id).run();

  return c.json({ message: 'Budget updated successfully.' });
});

// Delete Budget
budgetRoutes.delete('/:id', async (c) => {
  const user = c.get('user');
  const id = c.req.param('id');

  await c.env.DB.prepare('DELETE FROM budgets WHERE id = ? AND userId = ?').bind(id, user.id).run();
  return c.json({ message: 'Budget removed successfully.' });
});
