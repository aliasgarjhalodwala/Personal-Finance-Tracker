import { getDB } from '../config/db.js';
import { v4 as uuidv4 } from 'uuid';

export interface ICategory {
  id: string;
  userId?: string | null;
  name: string;
  icon: string;
  color: string;
  type: 'expense' | 'income';
  isSystem: boolean;
  isDeleted: boolean;
  createdAt: string;
  updatedAt: string;
}

export class CategoryModel {
  static listForUser(userId: string): ICategory[] {
    const db = getDB();
    const rows = db.prepare(`
      SELECT * FROM categories
      WHERE (userId IS NULL OR userId = ?)
        AND isDeleted = 0
      ORDER BY isSystem DESC, name ASC
    `).all(userId) as any[];

    return rows.map((r) => ({
      ...r,
      isSystem: Boolean(r.isSystem),
      isDeleted: Boolean(r.isDeleted)
    }));
  }

  static findById(id: string, userId: string): ICategory | null {
    const db = getDB();
    const row = db.prepare(`
      SELECT * FROM categories
      WHERE id = ? AND (userId IS NULL OR userId = ?) AND isDeleted = 0
    `).get(id, userId) as any;

    if (!row) return null;
    return {
      ...row,
      isSystem: Boolean(row.isSystem),
      isDeleted: Boolean(row.isDeleted)
    };
  }

  static create(data: {
    userId: string;
    name: string;
    icon: string;
    color: string;
    type: 'expense' | 'income';
  }): ICategory {
    const db = getDB();
    const id = `cat-custom-${uuidv4().slice(0, 8)}`;
    const now = new Date().toISOString();

    const cat: ICategory = {
      id,
      userId: data.userId,
      name: data.name.trim(),
      icon: data.icon,
      color: data.color,
      type: data.type,
      isSystem: false,
      isDeleted: false,
      createdAt: now,
      updatedAt: now
    };

    const stmt = db.prepare(`
      INSERT INTO categories (id, userId, name, icon, color, type, isSystem, isDeleted, createdAt, updatedAt)
      VALUES (@id, @userId, @name, @icon, @color, @type, 0, 0, @createdAt, @updatedAt)
    `);

    stmt.run(cat);
    return cat;
  }

  static update(
    id: string,
    userId: string,
    updates: Partial<Pick<ICategory, 'name' | 'icon' | 'color' | 'type'>>
  ): ICategory | null {
    const db = getDB();
    const existing = this.findById(id, userId);
    if (!existing) return null;
    if (existing.isSystem) {
      throw new Error('System categories cannot be modified.');
    }
    if (existing.userId !== userId) {
      throw new Error('Unauthorized to modify this category.');
    }

    const updated: ICategory = {
      ...existing,
      ...updates,
      updatedAt: new Date().toISOString()
    };

    const stmt = db.prepare(`
      UPDATE categories
      SET name = @name, icon = @icon, color = @color, type = @type, updatedAt = @updatedAt
      WHERE id = @id AND userId = @userId
    `);

    stmt.run({
      id: updated.id,
      userId: updated.userId,
      name: updated.name,
      icon: updated.icon,
      color: updated.color,
      type: updated.type,
      updatedAt: updated.updatedAt
    });

    return updated;
  }

  static delete(id: string, userId: string): boolean {
    const db = getDB();
    const existing = this.findById(id, userId);
    if (!existing) return false;
    if (existing.isSystem) {
      throw new Error('System categories cannot be deleted.');
    }
    if (existing.userId !== userId) {
      throw new Error('Unauthorized to delete this category.');
    }

    // Safety check: verify no active transactions reference this category
    const txCount = db.prepare(`
      SELECT COUNT(*) as count FROM transactions WHERE categoryId = ? AND userId = ?
    `).get(id, userId) as { count: number };

    if (txCount.count > 0) {
      throw new Error(`Cannot delete category: ${txCount.count} transaction(s) are currently assigned to it. Please reassign or delete those transactions first.`);
    }

    db.prepare('UPDATE categories SET isDeleted = 1, updatedAt = datetime(\'now\') WHERE id = ? AND userId = ?')
      .run(id, userId);

    return true;
  }
}
