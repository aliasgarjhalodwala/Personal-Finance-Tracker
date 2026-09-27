import { Context, Next } from 'hono';
import { verifyJWT } from '../utils/jwt';
import { Env, AuthUser } from '../types';

declare module 'hono' {
  interface ContextVariableMap {
    user: AuthUser;
  }
}

export async function authMiddleware(c: Context<{ Bindings: Env }>, next: Next) {
  const authHeader = c.req.header('Authorization');
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return c.json({ message: 'Authentication token is required.' }, 401);
  }

  const token = authHeader.split(' ')[1];
  try {
    const user = await verifyJWT(token, c.env.JWT_SECRET || 'expense_tracker_secret');
    c.set('user', user);
    await next();
  } catch {
    return c.json({ message: 'Invalid or expired authentication token.' }, 401);
  }
}
