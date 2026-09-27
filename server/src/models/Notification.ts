import { getDB } from '../config/db.js';
import { v4 as uuidv4 } from 'uuid';

export interface INotification {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: 'budget_warning' | 'budget_exceeded' | 'system' | 'reminder';
  read: boolean;
  data?: any;
  createdAt: string;
}

export class NotificationModel {
  static create(data: {
    userId: string;
    title: string;
    message: string;
    type: 'budget_warning' | 'budget_exceeded' | 'system' | 'reminder';
    data?: any;
  }): INotification {
    const db = getDB();
    const id = `notif-${uuidv4()}`;
    const now = new Date().toISOString();

    const notif: INotification = {
      id,
      userId: data.userId,
      title: data.title,
      message: data.message,
      type: data.type,
      read: false,
      data: data.data,
      createdAt: now
    };

    const stmt = db.prepare(`
      INSERT INTO notifications (id, userId, title, message, type, read, data, createdAt)
      VALUES (@id, @userId, @title, @message, @type, 0, @data, @createdAt)
    `);

    stmt.run({
      ...notif,
      data: notif.data ? JSON.stringify(notif.data) : null
    });

    return notif;
  }

  static listForUser(userId: string, limit: number = 50): INotification[] {
    const db = getDB();
    const rows = db.prepare(`
      SELECT * FROM notifications
      WHERE userId = ?
      ORDER BY createdAt DESC
      LIMIT ?
    `).all(userId, limit) as any[];

    return rows.map((r) => ({
      ...r,
      read: Boolean(r.read),
      data: r.data ? JSON.parse(r.data) : undefined
    }));
  }

  static markAsRead(id: string, userId: string): boolean {
    const db = getDB();
    const result = db.prepare('UPDATE notifications SET read = 1 WHERE id = ? AND userId = ?').run(id, userId);
    return result.changes > 0;
  }

  static markAllAsRead(userId: string): number {
    const db = getDB();
    const result = db.prepare('UPDATE notifications SET read = 1 WHERE userId = ? AND read = 0').run(userId);
    return result.changes;
  }

  static getUnreadCount(userId: string): number {
    const db = getDB();
    const row = db.prepare('SELECT COUNT(*) as unreadCount FROM notifications WHERE userId = ? AND read = 0').get(userId) as { unreadCount: number };
    return row.unreadCount || 0;
  }
}
