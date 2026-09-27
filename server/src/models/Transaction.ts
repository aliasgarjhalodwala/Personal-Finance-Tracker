import { getDB } from '../config/db.js';
import { v4 as uuidv4 } from 'uuid';
import { ICategory } from './Category.js';

export interface ITransaction {
  id: string;
  userId: string;
  type: 'expense' | 'income';
  amount: number; // Stored in minor units (paise)
  title: string;
  categoryId: string;
  paymentMethod: string;
  date: string; // YYYY-MM-DD
  time?: string;
  notes?: string;
  tags: string[];
  receiptUrl?: string;
  isRecurring: boolean;
  createdAt: string;
  updatedAt: string;
  category?: ICategory;
}

export interface TransactionFilterOptions {
  userId: string;
  type?: 'expense' | 'income' | 'all';
  categoryId?: string;
  startDate?: string;
  endDate?: string;
  minAmount?: number;
  maxAmount?: number;
  paymentMethod?: string;
  search?: string;
  page?: number;
  limit?: number;
  sortBy?: 'newest' | 'oldest' | 'highest' | 'lowest';
}

export class TransactionModel {
  static create(data: {
    userId: string;
    type: 'expense' | 'income';
    amount: number; // in minor units
    title: string;
    categoryId: string;
    paymentMethod?: string;
    date: string;
    time?: string;
    notes?: string;
    tags?: string[];
    receiptUrl?: string;
    isRecurring?: boolean;
  }): ITransaction {
    const db = getDB();
    const id = `tx-${uuidv4()}`;
    const now = new Date().toISOString();

    const tx: ITransaction = {
      id,
      userId: data.userId,
      type: data.type,
      amount: Math.round(data.amount),
      title: data.title.trim(),
      categoryId: data.categoryId,
      paymentMethod: data.paymentMethod || 'UPI',
      date: data.date,
      time: data.time || new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
      notes: data.notes?.trim() || '',
      tags: data.tags || [],
      receiptUrl: data.receiptUrl || '',
      isRecurring: Boolean(data.isRecurring),
      createdAt: now,
      updatedAt: now
    };

    const stmt = db.prepare(`
      INSERT INTO transactions (id, userId, type, amount, title, categoryId, paymentMethod, date, time, notes, tags, receiptUrl, isRecurring, createdAt, updatedAt)
      VALUES (@id, @userId, @type, @amount, @title, @categoryId, @paymentMethod, @date, @time, @notes, @tags, @receiptUrl, @isRecurring, @createdAt, @updatedAt)
    `);

    stmt.run({
      ...tx,
      tags: JSON.stringify(tx.tags),
      isRecurring: tx.isRecurring ? 1 : 0
    });

    return this.findById(id, data.userId)!;
  }

  static findById(id: string, userId: string): ITransaction | null {
    const db = getDB();
    const row = db.prepare(`
      SELECT t.*, 
             c.name as cat_name, c.icon as cat_icon, c.color as cat_color, c.type as cat_type, c.isSystem as cat_isSystem
      FROM transactions t
      LEFT JOIN categories c ON t.categoryId = c.id
      WHERE t.id = ? AND t.userId = ?
    `).get(id, userId) as any;

    if (!row) return null;

    return this.mapRow(row);
  }

  static query(options: TransactionFilterOptions): { transactions: ITransaction[]; total: number; page: number; totalPages: number } {
    const db = getDB();
    const page = Math.max(1, options.page || 1);
    const limit = Math.min(100, Math.max(1, options.limit || 20));
    const offset = (page - 1) * limit;

    const conditions: string[] = ['t.userId = ?'];
    const params: any[] = [options.userId];

    if (options.type && options.type !== 'all') {
      conditions.push('t.type = ?');
      params.push(options.type);
    }

    if (options.categoryId) {
      conditions.push('t.categoryId = ?');
      params.push(options.categoryId);
    }

    if (options.startDate) {
      conditions.push('t.date >= ?');
      params.push(options.startDate);
    }

    if (options.endDate) {
      conditions.push('t.date <= ?');
      params.push(options.endDate);
    }

    if (options.minAmount !== undefined) {
      conditions.push('t.amount >= ?');
      params.push(options.minAmount);
    }

    if (options.maxAmount !== undefined) {
      conditions.push('t.amount <= ?');
      params.push(options.maxAmount);
    }

    if (options.paymentMethod) {
      conditions.push('t.paymentMethod = ?');
      params.push(options.paymentMethod);
    }

    if (options.search && options.search.trim()) {
      conditions.push('(t.title LIKE ? OR t.notes LIKE ? OR c.name LIKE ?)');
      const term = `%${options.search.trim()}%`;
      params.push(term, term, term);
    }

    const whereClause = conditions.join(' AND ');

    // Sorting
    let orderBy = 't.date DESC, t.createdAt DESC';
    if (options.sortBy === 'oldest') {
      orderBy = 't.date ASC, t.createdAt ASC';
    } else if (options.sortBy === 'highest') {
      orderBy = 't.amount DESC';
    } else if (options.sortBy === 'lowest') {
      orderBy = 't.amount ASC';
    }

    // Count
    const countSql = `
      SELECT COUNT(*) as total
      FROM transactions t
      LEFT JOIN categories c ON t.categoryId = c.id
      WHERE ${whereClause}
    `;
    const totalRow = db.prepare(countSql).get(...params) as { total: number };
    const total = totalRow.total;

    // Data query
    const dataSql = `
      SELECT t.*, 
             c.name as cat_name, c.icon as cat_icon, c.color as cat_color, c.type as cat_type, c.isSystem as cat_isSystem
      FROM transactions t
      LEFT JOIN categories c ON t.categoryId = c.id
      WHERE ${whereClause}
      ORDER BY ${orderBy}
      LIMIT ? OFFSET ?
    `;

    const rows = db.prepare(dataSql).all(...params, limit, offset) as any[];

    return {
      transactions: rows.map(this.mapRow),
      total,
      page,
      totalPages: Math.ceil(total / limit) || 1
    };
  }

  static update(
    id: string,
    userId: string,
    updates: Partial<Omit<ITransaction, 'id' | 'userId' | 'createdAt'>>
  ): ITransaction | null {
    const db = getDB();
    const existing = this.findById(id, userId);
    if (!existing) return null;

    const updated: ITransaction = {
      ...existing,
      ...updates,
      updatedAt: new Date().toISOString()
    };

    const stmt = db.prepare(`
      UPDATE transactions
      SET type = @type,
          amount = @amount,
          title = @title,
          categoryId = @categoryId,
          paymentMethod = @paymentMethod,
          date = @date,
          time = @time,
          notes = @notes,
          tags = @tags,
          receiptUrl = @receiptUrl,
          isRecurring = @isRecurring,
          updatedAt = @updatedAt
      WHERE id = @id AND userId = @userId
    `);

    stmt.run({
      ...updated,
      tags: JSON.stringify(updated.tags),
      isRecurring: updated.isRecurring ? 1 : 0
    });

    return this.findById(id, userId);
  }

  static delete(id: string, userId: string): boolean {
    const db = getDB();
    const result = db.prepare('DELETE FROM transactions WHERE id = ? AND userId = ?').run(id, userId);
    return result.changes > 0;
  }

  private static mapRow(row: any): ITransaction {
    let tags: string[] = [];
    try {
      tags = row.tags ? JSON.parse(row.tags) : [];
    } catch {
      tags = [];
    }

    return {
      id: row.id,
      userId: row.userId,
      type: row.type,
      amount: row.amount,
      title: row.title,
      categoryId: row.categoryId,
      paymentMethod: row.paymentMethod,
      date: row.date,
      time: row.time,
      notes: row.notes,
      tags,
      receiptUrl: row.receiptUrl,
      isRecurring: Boolean(row.isRecurring),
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
}
