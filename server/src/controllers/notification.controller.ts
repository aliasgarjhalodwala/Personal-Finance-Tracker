import { Response } from 'express';
import { AuthRequest } from '../middlewares/auth.middleware.js';
import { NotificationModel } from '../models/Notification.js';

export class NotificationController {
  static async list(req: AuthRequest, res: Response) {
    try {
      const notifications = NotificationModel.listForUser(req.user!.id);
      const unreadCount = NotificationModel.getUnreadCount(req.user!.id);
      res.json({
        success: true,
        data: notifications,
        unreadCount
      });
    } catch (err: any) {
      res.status(400).json({
        success: false,
        error: err.message
      });
    }
  }

  static async markRead(req: AuthRequest, res: Response) {
    try {
      NotificationModel.markAsRead(String(req.params.id), req.user!.id);
      res.json({
        success: true,
        message: 'Notification marked as read'
      });
    } catch (err: any) {
      res.status(400).json({
        success: false,
        error: err.message
      });
    }
  }

  static async markAllRead(req: AuthRequest, res: Response) {
    try {
      const count = NotificationModel.markAllAsRead(req.user!.id);
      res.json({
        success: true,
        updatedCount: count
      });
    } catch (err: any) {
      res.status(400).json({
        success: false,
        error: err.message
      });
    }
  }

  static async getUnreadCount(req: AuthRequest, res: Response) {
    try {
      const count = NotificationModel.getUnreadCount(req.user!.id);
      res.json({
        success: true,
        unreadCount: count
      });
    } catch (err: any) {
      res.status(400).json({
        success: false,
        error: err.message
      });
    }
  }
}
