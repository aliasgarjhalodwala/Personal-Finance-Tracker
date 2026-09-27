import { connectDB, getDB } from './config/db.js';

export async function clearAllUserData() {
  await connectDB();
  const db = getDB();

  console.log('🧹 Clearing all transaction records, budgets, notifications, and custom categories...');

  db.prepare('DELETE FROM transactions').run();
  db.prepare('DELETE FROM budgets').run();
  db.prepare('DELETE FROM notifications').run();
  db.prepare('DELETE FROM categories WHERE isSystem = 0').run();
  db.prepare('DELETE FROM audit_logs').run();

  console.log('✅ Database is completely clean and ready for real production usage.');
  process.exit(0);
}

clearAllUserData().catch((err) => {
  console.error('Clean error:', err);
  process.exit(1);
});
