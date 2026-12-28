import { Hono } from 'hono';
import { Env } from '../types';
import { authMiddleware } from '../middlewares/auth';

export const categoryRoutes = new Hono<{ Bindings: Env }>();
categoryRoutes.use('*', authMiddleware);

// List Categories
categoryRoutes.get('/', async (c) => {
  const user = c.get('user');
  const { results } = await c.env.DB.prepare(`
    SELECT * FROM categories
    WHERE (userId IS NULL OR userId = ?) AND isDeleted = 0
    ORDER BY isSystem DESC, name ASC
  `).bind(user.id).all();

  return c.json(results.map((r: any) => ({
    ...r,
    isSystem: Boolean(r.isSystem),
    isDeleted: Boolean(r.isDeleted)
  })));
});

// Create Custom Category
categoryRoutes.post('/', async (c) => {
  const user = c.get('user');
  const { name, icon, color, type } = await c.req.json();

  if (!name || !type) {
    return c.json({ message: 'Category name and type are required.' }, 400);
  }

  const id = `cat_${crypto.randomUUID().slice(0, 8)}`;
  const now = new Date().toISOString();

  await c.env.DB.prepare(`
    INSERT INTO categories (id, userId, name, icon, color, type, isSystem, isDeleted, createdAt, updatedAt)
    VALUES (?, ?, ?, ?, ?, ?, 0, 0, ?, ?)
  `).bind(id, user.id, name.trim(), icon || 'more-horizontal', color || '#64748B', type, now, now).run();

  return c.json({
    id,
    userId: user.id,
    name: name.trim(),
    icon: icon || 'more-horizontal',
    color: color || '#64748B',
    type,
    isSystem: false,
    isDeleted: false,
    createdAt: now,
    updatedAt: now
  }, 201);
});

// Update Category
categoryRoutes.put('/:id', async (c) => {
  const user = c.get('user');
  const id = c.req.param('id');
  const { name, icon, color, type } = await c.req.json();

  const existing = await c.env.DB.prepare('SELECT * FROM categories WHERE id = ?').bind(id).first() as any;
  if (!existing) {
    return c.json({ message: 'Category not found.' }, 404);
  }
  if (existing.isSystem) {
    return c.json({ message: 'System default categories cannot be edited.' }, 403);
  }
  if (existing.userId !== user.id) {
    return c.json({ message: 'Unauthorized to edit this category.' }, 403);
  }

  const now = new Date().toISOString();
  await c.env.DB.prepare(`
    UPDATE categories
    SET name = COALESCE(?, name),
        icon = COALESCE(?, icon),
        color = COALESCE(?, color),
        type = COALESCE(?, type),
        updatedAt = ?
    WHERE id = ? AND userId = ?
  `).bind(
    name?.trim() ?? null,
    icon ?? null,
    color ?? null,
    type ?? null,
    now,
    id,
    user.id
  ).run();

  const updated = await c.env.DB.prepare('SELECT * FROM categories WHERE id = ?').bind(id).first() as any;
  return c.json({
    ...updated,
    isSystem: Boolean(updated.isSystem),
    isDeleted: Boolean(updated.isDeleted)
  });
});

// Delete Category
categoryRoutes.delete('/:id', async (c) => {
  const user = c.get('user');
  const id = c.req.param('id');

  const existing = await c.env.DB.prepare('SELECT * FROM categories WHERE id = ?').bind(id).first() as any;
  if (!existing) {
    return c.json({ message: 'Category not found.' }, 404);
  }
  if (existing.isSystem) {
    return c.json({ message: 'System categories cannot be deleted.' }, 403);
  }
  if (existing.userId !== user.id) {
    return c.json({ message: 'Unauthorized to delete this category.' }, 403);
  }

  // Verify no active transactions link to this category
  const txCount = await c.env.DB.prepare('SELECT COUNT(*) as count FROM transactions WHERE categoryId = ? AND userId = ?')
    .bind(id, user.id)
    .first() as { count: number };

  if (txCount && txCount.count > 0) {
    return c.json({
      message: `Cannot delete category: ${txCount.count} transaction(s) are assigned to it.`
    }, 400);
  }

  await c.env.DB.prepare('UPDATE categories SET isDeleted = 1, updatedAt = datetime(\'now\') WHERE id = ? AND userId = ?')
    .bind(id, user.id)
    .run();

  return c.json({ message: 'Category deleted successfully.' });
});
