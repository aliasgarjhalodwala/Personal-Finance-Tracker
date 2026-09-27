import { Response } from 'express';
import { AuthRequest } from '../middlewares/auth.middleware.js';
import { UserModel } from '../models/User.js';

export class UserController {
  static async getProfile(req: AuthRequest, res: Response) {
    const user = UserModel.findById(req.user!.id);
    if (!user) {
      return res.status(404).json({ success: false, error: 'User not found' });
    }
    const { passwordHash, ...safeUser } = user;
    res.json({
      success: true,
      data: safeUser
    });
  }

  static async updateProfile(req: AuthRequest, res: Response) {
    try {
      const { name, avatar, currency, language, notificationsEnabled, budgetAlertThreshold } = req.body;
      const updated = UserModel.update(req.user!.id, {
        name,
        avatar,
        currency,
        language,
        notificationsEnabled,
        budgetAlertThreshold
      });

      if (!updated) {
        return res.status(404).json({ success: false, error: 'User not found' });
      }

      const { passwordHash, ...safeUser } = updated;
      res.json({
        success: true,
        data: safeUser
      });
    } catch (err: any) {
      res.status(400).json({
        success: false,
        error: err.message
      });
    }
  }
}
