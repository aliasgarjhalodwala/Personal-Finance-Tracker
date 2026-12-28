import { Hono } from 'hono';
import { Env } from '../types';
import { authMiddleware } from '../middlewares/auth';

export const transactionRoutes = new Hono<{ Bindings: Env }>();
transactionRoutes.use('*', authMiddleware);

// List Transactions with Filters & Search
transactionRoutes.get('/', async (c) => {
  const user = c.get('user');
  const type = c.req.query('type');
  const categoryId = c.req.query('categoryId');
  const paymentMethod = c.req.query('paymentMethod');
  const search = c.req.query('search');
  const startDate = c.req.query('startDate');
  const endDate = c.req.query('endDate');
  const limit = Math.min(Number(c.req.query('limit') || 100), 200);

  let query = `
    SELECT t.*,
           c.name as category_name, c.icon as category_icon, c.color as category_color, c.type as category_type
    FROM transactions t
    LEFT JOIN categories c ON t.categoryId = c.id
    WHERE t.userId = ?
  `;
  const params: any[] = [user.id];

  if (type) {
    query += ` AND t.type = ?`;
    params.push(type);
  }
  if (categoryId) {
    query += ` AND t.categoryId = ?`;
    params.push(categoryId);
  }
  if (paymentMethod) {
    query += ` AND t.paymentMethod = ?`;
    params.push(paymentMethod);
  }
  if (startDate) {
    query += ` AND t.date >= ?`;
    params.push(startDate);
  }
  if (endDate) {
    query += ` AND t.date <= ?`;
    params.push(endDate);
  }
  if (search) {
    query += ` AND (t.title LIKE ? OR t.notes LIKE ? OR c.name LIKE ?)`;
    const s = `%${search.trim()}%`;
    params.push(s, s, s);
  }

  query += ` ORDER BY t.date DESC, t.createdAt DESC LIMIT ?`;
  params.push(limit);

  const { results } = await c.env.DB.prepare(query).bind(...params).all();

  return c.json(results.map((r: any) => ({
    id: r.id,
    userId: r.userId,
    categoryId: r.categoryId,
    amount: r.amount,
    type: r.type,
    title: r.title,
    paymentMethod: r.paymentMethod,
    date: r.date,
    time: r.time,
    notes: r.notes,
    tags: r.tags ? JSON.parse(r.tags) : [],
    createdAt: r.createdAt,
    updatedAt: r.updatedAt,
    category: r.category_name ? {
      id: r.categoryId,
      name: r.category_name,
      icon: r.category_icon,
      color: r.category_color,
      type: r.category_type
    } : null
  })));
});

// Create Transaction
transactionRoutes.post('/', async (c) => {
  const user = c.get('user');
  const { title, type, amountInMinorUnits, categoryId, paymentMethod, date, time, notes, tags } = await c.req.json();

  if (!title || !type || amountInMinorUnits === undefined || !categoryId || !date) {
    return c.json({ message: 'Missing required transaction fields.' }, 400);
  }

  const id = `tx_${crypto.randomUUID()}`;
  const now = new Date().toISOString();

  await c.env.DB.prepare(`
    INSERT INTO transactions (id, userId, categoryId, amount, type, title, paymentMethod, date, time, notes, tags, isRecurring, createdAt, updatedAt)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?, ?)
  `).bind(
    id,
    user.id,
    categoryId,
    amountInMinorUnits,
    type,
    title.trim(),
    paymentMethod || 'UPI',
    date,
    time || new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
    notes || '',
    tags ? JSON.stringify(tags) : '[]',
    now,
    now
  ).run();

  // Automatic Budget Threshold Check for Expenses
  if (type === 'expense') {
    const monthKey = date.slice(0, 7); // YYYY-MM
    const budget = await c.env.DB.prepare('SELECT * FROM budgets WHERE userId = ? AND categoryId = ? AND month = ?')
      .bind(user.id, categoryId, monthKey)
      .first() as any;

    if (budget) {
      const monthSpent = await c.env.DB.prepare('SELECT SUM(amount) as total FROM transactions WHERE userId = ? AND categoryId = ? AND type = \'expense\' AND date LIKE ?')
        .bind(user.id, categoryId, `${monthKey}%`)
        .first() as { total: number };

      const currentTotal = monthSpent?.total || 0;
      const pct = (currentTotal / budget.amount) * 100;

      if (currentTotal > budget.amount) {
        await c.env.DB.prepare(`
          INSERT INTO notifications (id, userId, title, message, type, read, createdAt)
          VALUES (?, ?, ?, ?, 'budget_exceeded', 0, datetime('now'))
        `).bind(
          `notif_${crypto.randomUUID()}`,
          user.id,
          'Budget Limit Exceeded',
          `You have spent ₹${(currentTotal/100).toLocaleString('en-IN')} on this category, exceeding your budget limit of ₹${(budget.amount/100).toLocaleString('en-IN')}.`
        ).run();
      } else if (pct >= (budget.alertThreshold || 80)) {
        await c.env.DB.prepare(`
          INSERT INTO notifications (id, userId, title, message, type, read, createdAt)
          VALUES (?, ?, ?, ?, 'budget_warning', 0, datetime('now'))
        `).bind(
          `notif_${crypto.randomUUID()}`,
          user.id,
          'Budget Alert Threshold Reached',
          `You have reached ${Math.round(pct)}% of your monthly budget limit.`
        ).run();
      }
    }
  }

  const created = await c.env.DB.prepare(`
    SELECT t.*, c.name as category_name, c.icon as category_icon, c.color as category_color, c.type as category_type
    FROM transactions t
    LEFT JOIN categories c ON t.categoryId = c.id
    WHERE t.id = ?
  `).bind(id).first() as any;

  return c.json({
    id: created.id,
    userId: created.userId,
    categoryId: created.categoryId,
    amount: created.amount,
    type: created.type,
    title: created.title,
    paymentMethod: created.paymentMethod,
    date: created.date,
    time: created.time,
    notes: created.notes,
    createdAt: created.createdAt,
    category: created.category_name ? {
      id: created.categoryId,
      name: created.category_name,
      icon: created.category_icon,
      color: created.category_color,
      type: created.category_type
    } : null
  }, 201);
});

// Update Transaction
transactionRoutes.put('/:id', async (c) => {
  const user = c.get('user');
  const id = c.req.param('id');
  const updates = await c.req.json();
  const now = new Date().toISOString();

  await c.env.DB.prepare(`
    UPDATE transactions
    SET title = COALESCE(?, title),
        amount = COALESCE(?, amount),
        type = COALESCE(?, type),
        categoryId = COALESCE(?, categoryId),
        paymentMethod = COALESCE(?, paymentMethod),
        date = COALESCE(?, date),
        time = COALESCE(?, time),
        notes = COALESCE(?, notes),
        updatedAt = ?
    WHERE id = ? AND userId = ?
  `).bind(
    updates.title ?? null,
    updates.amountInMinorUnits ?? null,
    updates.type ?? null,
    updates.categoryId ?? null,
    updates.paymentMethod ?? null,
    updates.date ?? null,
    updates.time ?? null,
    updates.notes ?? null,
    now,
    id,
    user.id
  ).run();

  const updated = await c.env.DB.prepare('SELECT * FROM transactions WHERE id = ?').bind(id).first() as any;
  return c.json(updated);
});

// Delete Transaction
transactionRoutes.delete('/:id', async (c) => {
  const user = c.get('user');
  const id = c.req.param('id');

  await c.env.DB.prepare('DELETE FROM transactions WHERE id = ? AND userId = ?').bind(id, user.id).run();
  return c.json({ message: 'Transaction deleted successfully.' });
});
