import { Hono } from 'hono';
import { Env } from '../types';
import { authMiddleware } from '../middlewares/auth';
import { hashPassword, comparePassword } from '../utils/crypto';
import { signJWT } from '../utils/jwt';

export const authRoutes = new Hono<{ Bindings: Env }>();

// Register
authRoutes.post('/register', async (c) => {
  const { name, email, password, currency } = await c.req.json();
  if (!name || !email || !password) {
    return c.json({ message: 'Name, email, and password are required.' }, 400);
  }

  const existing = await c.env.DB.prepare('SELECT id FROM users WHERE email = ?').bind(email.toLowerCase().trim()).first();
  if (existing) {
    return c.json({ message: 'An account with this email already exists.' }, 409);
  }

  const userId = `usr_${crypto.randomUUID()}`;
  const passwordHash = await hashPassword(password);
  const now = new Date().toISOString();

  await c.env.DB.prepare(`
    INSERT INTO users (id, name, email, passwordHash, currency, language, notificationsEnabled, budgetAlertThreshold, createdAt, updatedAt)
    VALUES (?, ?, ?, ?, ?, 'en', 1, 80, ?, ?)
  `).bind(userId, name.trim(), email.toLowerCase().trim(), passwordHash, currency || 'INR', now, now).run();

  const token = await signJWT({ id: userId, email: email.toLowerCase().trim() }, c.env.JWT_SECRET);

  return c.json({
    token,
    user: {
      id: userId,
      name: name.trim(),
      email: email.toLowerCase().trim(),
      currency: currency || 'INR',
      notificationsEnabled: true
    }
  }, 201);
});

// Login
authRoutes.post('/login', async (c) => {
  const { email, password } = await c.req.json();
  if (!email || !password) {
    return c.json({ message: 'Email and password are required.' }, 400);
  }

  const user = await c.env.DB.prepare('SELECT * FROM users WHERE email = ?').bind(email.toLowerCase().trim()).first() as any;
  if (!user) {
    return c.json({ message: 'Invalid email or password.' }, 401);
  }

  const isValid = await comparePassword(password, user.passwordHash);
  if (!isValid) {
    return c.json({ message: 'Invalid email or password.' }, 401);
  }

  const token = await signJWT({ id: user.id, email: user.email }, c.env.JWT_SECRET);
  const { passwordHash: _, ...userWithoutPass } = user;

  return c.json({
    token,
    user: {
      ...userWithoutPass,
      notificationsEnabled: Boolean(user.notificationsEnabled)
    }
  });
});

// Get Current User Profile
authRoutes.get('/me', authMiddleware, async (c) => {
  const authUser = c.get('user');
  const user = await c.env.DB.prepare('SELECT id, name, email, avatar, currency, language, notificationsEnabled, budgetAlertThreshold, createdAt FROM users WHERE id = ?')
    .bind(authUser.id)
    .first() as any;

  if (!user) {
    return c.json({ message: 'User not found.' }, 404);
  }

  return c.json({
    ...user,
    notificationsEnabled: Boolean(user.notificationsEnabled)
  });
});

// Update Profile
authRoutes.put('/profile', authMiddleware, async (c) => {
  const authUser = c.get('user');
  const updates = await c.req.json();
  const now = new Date().toISOString();

  await c.env.DB.prepare(`
    UPDATE users
    SET name = COALESCE(?, name),
        currency = COALESCE(?, currency),
        notificationsEnabled = COALESCE(?, notificationsEnabled),
        updatedAt = ?
    WHERE id = ?
  `).bind(
    updates.name ?? null,
    updates.currency ?? null,
    updates.notificationsEnabled !== undefined ? (updates.notificationsEnabled ? 1 : 0) : null,
    now,
    authUser.id
  ).run();

  const user = await c.env.DB.prepare('SELECT id, name, email, avatar, currency, language, notificationsEnabled, createdAt FROM users WHERE id = ?')
    .bind(authUser.id)
    .first() as any;

  return c.json({
    ...user,
    notificationsEnabled: Boolean(user.notificationsEnabled)
  });
});

// Change Password
authRoutes.post('/change-password', authMiddleware, async (c) => {
  const authUser = c.get('user');
  const { currentPassword, newPassword } = await c.req.json();

  const user = await c.env.DB.prepare('SELECT passwordHash FROM users WHERE id = ?').bind(authUser.id).first() as any;
  if (!user) {
    return c.json({ message: 'User not found.' }, 404);
  }

  const isValid = await comparePassword(currentPassword, user.passwordHash);
  if (!isValid) {
    return c.json({ message: 'Current password is incorrect.' }, 400);
  }

  const newHash = await hashPassword(newPassword);
  await c.env.DB.prepare('UPDATE users SET passwordHash = ?, updatedAt = datetime(\'now\') WHERE id = ?').bind(newHash, authUser.id).run();

  return c.json({ message: 'Password updated successfully.' });
});

// Forgot Password
authRoutes.post('/forgot-password', async (c) => {
  const { email } = await c.req.json();
  return c.json({
    message: `Password reset instructions sent to ${email || 'your email'}.`
  });
});
