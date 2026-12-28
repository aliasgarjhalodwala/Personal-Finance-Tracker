import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { Env } from './types';
import { authRoutes } from './routes/auth';
import { categoryRoutes } from './routes/categories';
import { transactionRoutes } from './routes/transactions';
import { budgetRoutes } from './routes/budgets';
import { reportRoutes } from './routes/reports';
import { notificationRoutes } from './routes/notifications';

const app = new Hono<{ Bindings: Env }>();

// CORS Middleware
app.use('*', async (c, next) => {
  const corsMiddleware = cors({
    origin: (origin) => {
      // Allow Cloudflare Pages preview URLs, production domains, and local dev
      if (!origin) return '*';
      if (origin.includes('localhost') || origin.includes('pages.dev')) {
        return origin;
      }
      return c.env.CORS_ORIGIN || origin;
    },
    allowMethods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowHeaders: ['Content-Type', 'Authorization'],
    exposeHeaders: ['Content-Length'],
    maxAge: 86400,
    credentials: true
  });
  return corsMiddleware(c, next);
});

// Health check
const handleHealth = (c: any) => {
  return c.json({
    status: 'healthy',
    runtime: 'Cloudflare Workers (Edge)',
    timestamp: new Date().toISOString()
  });
};
app.get('/health', handleHealth);
app.get('/api/health', handleHealth);

// Mount Routes (supporting both /api/* and root /* endpoints)
app.route('/auth', authRoutes);
app.route('/api/auth', authRoutes);

app.route('/user', authRoutes);
app.route('/api/user', authRoutes);

app.route('/categories', categoryRoutes);
app.route('/api/categories', categoryRoutes);

app.route('/transactions', transactionRoutes);
app.route('/api/transactions', transactionRoutes);

app.route('/budgets', budgetRoutes);
app.route('/api/budgets', budgetRoutes);

app.route('/reports', reportRoutes);
app.route('/api/reports', reportRoutes);

app.route('/notifications', notificationRoutes);
app.route('/api/notifications', notificationRoutes);

// 404 Handler
app.notFound((c) => {
  return c.json({ message: 'API route not found.' }, 404);
});

// Global Error Handler
app.onError((err, c) => {
  console.error('Worker error:', err);
  return c.json({
    message: err.message || 'Internal server error occurred on edge worker.'
  }, 500);
});

export default app;
