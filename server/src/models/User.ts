import { getDB } from '../config/db.js';
import { v4 as uuidv4 } from 'uuid';

export interface IUser {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  avatar?: string | null;
  currency: string;
  language: string;
  notificationsEnabled: boolean;
  budgetAlertThreshold: number;
  createdAt: string;
  updatedAt: string;
}

export class UserModel {
  static create(data: {
    name: string;
    email: string;
    passwordHash: string;
    avatar?: string;
    currency?: string;
  }): IUser {
    const db = getDB();
    const id = uuidv4();
    const now = new Date().toISOString();
    const user: IUser = {
      id,
      name: data.name.trim(),
      email: data.email.toLowerCase().trim(),
      passwordHash: data.passwordHash,
      avatar: data.avatar || null,
      currency: data.currency || 'INR',
      language: 'en',
      notificationsEnabled: true,
      budgetAlertThreshold: 80,
      createdAt: now,
      updatedAt: now
    };

    const stmt = db.prepare(`
      INSERT INTO users (id, name, email, passwordHash, avatar, currency, language, notificationsEnabled, budgetAlertThreshold, createdAt, updatedAt)
      VALUES (@id, @name, @email, @passwordHash, @avatar, @currency, @language, @notificationsEnabled, @budgetAlertThreshold, @createdAt, @updatedAt)
    `);

    stmt.run({
      ...user,
      notificationsEnabled: user.notificationsEnabled ? 1 : 0
    });

    return user;
  }

  static findByEmail(email: string): IUser | null {
    const db = getDB();
    const row = db.prepare('SELECT * FROM users WHERE email = ?').get(email.toLowerCase().trim()) as any;
    if (!row) return null;
    return {
      ...row,
      notificationsEnabled: Boolean(row.notificationsEnabled)
    };
  }

  static findById(id: string): IUser | null {
    const db = getDB();
    const row = db.prepare('SELECT * FROM users WHERE id = ?').get(id) as any;
    if (!row) return null;
    return {
      ...row,
      notificationsEnabled: Boolean(row.notificationsEnabled)
    };
  }

  static update(id: string, updates: Partial<Omit<IUser, 'id' | 'createdAt'>>): IUser | null {
    const db = getDB();
    const user = this.findById(id);
    if (!user) return null;

    const updated: IUser = {
      ...user,
      ...updates,
      updatedAt: new Date().toISOString()
    };

    const stmt = db.prepare(`
      UPDATE users
      SET name = @name,
          email = @email,
          passwordHash = @passwordHash,
          avatar = @avatar,
          currency = @currency,
          language = @language,
          notificationsEnabled = @notificationsEnabled,
          budgetAlertThreshold = @budgetAlertThreshold,
          updatedAt = @updatedAt
      WHERE id = @id
    `);

    stmt.run({
      ...updated,
      notificationsEnabled: updated.notificationsEnabled ? 1 : 0
    });

    return updated;
  }
}
