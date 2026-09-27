import { Hono } from 'hono';
import { Env } from '../types';
import { authMiddleware } from '../middlewares/auth';

export const notificationRoutes = new Hono<{ Bindings: Env }>();
notificationRoutes.use('*', authMiddleware);

// List Notifications
notificationRoutes.get('/', async (c) => {
  const user = c.get('user');
  const { results } = await c.env.DB.prepare('SELECT * FROM notifications WHERE userId = ? ORDER BY createdAt DESC LIMIT 50')
    .bind(user.id)
    .all();

  return c.json(results.map((r: any) => ({
    ...r,
    read: Boolean(r.read)
  })));
});

// Get Unread Count
notificationRoutes.get('/unread-count', async (c) => {
  const user = c.get('user');
  const res = await c.env.DB.prepare('SELECT COUNT(*) as count FROM notifications WHERE userId = ? AND read = 0')
    .bind(user.id)
    .first() as { count: number };

  return c.json({ unreadCount: res?.count || 0 });
});

// Mark Single Notification as Read
notificationRoutes.put('/:id/read', async (c) => {
  const user = c.get('user');
  const id = c.req.param('id');

  await c.env.DB.prepare('UPDATE notifications SET read = 1 WHERE id = ? AND userId = ?').bind(id, user.id).run();
  return c.json({ message: 'Notification marked as read.' });
});

// Mark All Notifications as Read
notificationRoutes.put('/read-all', async (c) => {
  const user = c.get('user');
  await c.env.DB.prepare('UPDATE notifications SET read = 1 WHERE userId = ?').bind(user.id).run();
  return c.json({ message: 'All notifications marked as read.' });
});
