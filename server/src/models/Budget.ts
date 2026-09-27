import { getDB } from '../config/db.js';
import { v4 as uuidv4 } from 'uuid';
import { ICategory } from './Category.js';

export interface IBudget {
  id: string;
  userId: string;
  categoryId: string;
  amount: number; // Stored in minor units (paise)
  month: string; // YYYY-MM
  alertThreshold: number; // e.g. 80 (%)
  createdAt: string;
  updatedAt: string;
  category?: ICategory;
  spent?: number;
  remaining?: number;
  percentage?: number;
  status?: 'healthy' | 'approaching' | 'exceeded';
}

export class BudgetModel {
  static create(data: {
    userId: string;
    categoryId: string;
    amount: number;
    month: string;
    alertThreshold?: number;
  }): IBudget {
    const db = getDB();
    const id = `bdg-${uuidv4()}`;
    const now = new Date().toISOString();

    // Check if budget for this category and month already exists for this user
    const existing = db.prepare(`
      SELECT id FROM budgets WHERE userId = ? AND categoryId = ? AND month = ?
    `).get(data.userId, data.categoryId, data.month) as any;

    if (existing) {
      throw new Error(`A budget for this category already exists in ${data.month}. Please edit the existing budget.`);
    }

    const budget: IBudget = {
      id,
      userId: data.userId,
      categoryId: data.categoryId,
      amount: Math.round(data.amount),
      month: data.month,
      alertThreshold: data.alertThreshold || 80,
      createdAt: now,
      updatedAt: now
    };

    const stmt = db.prepare(`
      INSERT INTO budgets (id, userId, categoryId, amount, month, alertThreshold, createdAt, updatedAt)
      VALUES (@id, @userId, @categoryId, @amount, @month, @alertThreshold, @createdAt, @updatedAt)
    `);

    stmt.run(budget);
    return this.findById(id, data.userId)!;
  }

  static findById(id: string, userId: string): IBudget | null {
    const db = getDB();
    const row = db.prepare(`
      SELECT b.*, 
             c.name as cat_name, c.icon as cat_icon, c.color as cat_color, c.type as cat_type, c.isSystem as cat_isSystem
      FROM budgets b
      LEFT JOIN categories c ON b.categoryId = c.id
      WHERE b.id = ? AND b.userId = ?
    `).get(id, userId) as any;

    if (!row) return null;

    const budget = this.mapRow(row);
    return this.populateBudgetMetrics(budget);
  }

  static listForMonth(userId: string, month: string): IBudget[] {
    const db = getDB();
    const rows = db.prepare(`
      SELECT b.*, 
             c.name as cat_name, c.icon as cat_icon, c.color as cat_color, c.type as cat_type, c.isSystem as cat_isSystem
      FROM budgets b
      LEFT JOIN categories c ON b.categoryId = c.id
      WHERE b.userId = ? AND b.month = ?
      ORDER BY b.amount DESC
    `).all(userId, month) as any[];

    return rows.map((r) => this.populateBudgetMetrics(this.mapRow(r)));
  }

  static update(
    id: string,
    userId: string,
    updates: Partial<Pick<IBudget, 'amount' | 'alertThreshold' | 'categoryId'>>
  ): IBudget | null {
    const db = getDB();
    const existing = this.findById(id, userId);
    if (!existing) return null;

    const updated: IBudget = {
      ...existing,
      ...updates,
      amount: updates.amount !== undefined ? Math.round(updates.amount) : existing.amount,
      updatedAt: new Date().toISOString()
    };

    const stmt = db.prepare(`
      UPDATE budgets
      SET amount = @amount, alertThreshold = @alertThreshold, categoryId = @categoryId, updatedAt = @updatedAt
      WHERE id = @id AND userId = @userId
    `);

    stmt.run({
      id: updated.id,
      userId: updated.userId,
      amount: updated.amount,
      alertThreshold: updated.alertThreshold,
      categoryId: updated.categoryId,
      updatedAt: updated.updatedAt
    });

    return this.findById(id, userId);
  }

  static delete(id: string, userId: string): boolean {
    const db = getDB();
    const result = db.prepare('DELETE FROM budgets WHERE id = ? AND userId = ?').run(id, userId);
    return result.changes > 0;
  }

  private static mapRow(row: any): IBudget {
    return {
      id: row.id,
      userId: row.userId,
      categoryId: row.categoryId,
      amount: row.amount,
      month: row.month,
      alertThreshold: row.alertThreshold,
      createdAt: row.createdAt,
      updatedAt: row.updatedAt,
      category: row.cat_name ? {
        id: row.categoryId,
        name: row.cat_name,
        icon: row.cat_icon,
        color: row.cat_color,
        type: row.cat_type,
        isSystem: Boolean(row.cat_isSystem),
        isDeleted: false,
        createdAt: '',
        updatedAt: ''
      } : undefined
    };
  }

  private static populateBudgetMetrics(budget: IBudget): IBudget {
    const db = getDB();
    // Sum all expense transactions for this user, category, and month
    const monthPattern = `${budget.month}%`;
    const spentRow = db.prepare(`
      SELECT COALESCE(SUM(amount), 0) as totalSpent
      FROM transactions
      WHERE userId = ? AND categoryId = ? AND type = 'expense' AND date LIKE ?
    `).get(budget.userId, budget.categoryId, monthPattern) as { totalSpent: number };

    const spent = spentRow.totalSpent || 0;
    const remaining = budget.amount - spent;
    const percentage = budget.amount > 0 ? Math.round((spent / budget.amount) * 100) : 0;

    let status: 'healthy' | 'approaching' | 'exceeded' = 'healthy';
    if (percentage > 100) {
      status = 'exceeded';
    } else if (percentage >= budget.alertThreshold) {
      status = 'approaching';
    }

    return {
      ...budget,
      spent,
      remaining,
      percentage,
      status
    };
  }
}
