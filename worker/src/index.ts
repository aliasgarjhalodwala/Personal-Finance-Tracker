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
app.get('/api/health', (c) => {
  return c.json({
    status: 'healthy',
    runtime: 'Cloudflare Workers (Edge)',
    timestamp: new Date().toISOString()
  });
});

// Mount Routes
app.route('/api/auth', authRoutes);
app.route('/api/categories', categoryRoutes);
app.route('/api/transactions', transactionRoutes);
app.route('/api/budgets', budgetRoutes);
app.route('/api/reports', reportRoutes);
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
