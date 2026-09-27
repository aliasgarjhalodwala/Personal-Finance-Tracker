import dotenv from 'dotenv';
import { z } from 'zod';

dotenv.config();

const envSchema = z.object({
  PORT: z.string().default('5000').transform((val) => parseInt(val, 10)),
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  JWT_SECRET: z.string().default('production_expense_tracker_jwt_secret_key_antigravity_2026'),
  JWT_EXPIRES_IN: z.string().default('7d'),
  MONGODB_URI: z.string().default('mongodb://localhost:27017/expense_tracker'),
  SQLITE_DB_PATH: z.string().default('./data/expense_tracker.db'),
  CORS_ORIGIN: z.string().default('http://localhost:5173'),
  DEFAULT_CURRENCY: z.string().default('INR'),
  DEFAULT_CURRENCY_SYMBOL: z.string().default('₹')
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  console.error('Invalid environment variables:', parsed.error.format());
  process.exit(1);
}

export const env = parsed.data;
