import { Request, Response, NextFunction } from 'express';
import { AuthService } from '../services/auth.service.js';
import { AuthRequest } from '../middlewares/auth.middleware.js';
import { UserModel } from '../models/User.js';

export class AuthController {
  static async register(req: Request, res: Response, next: NextFunction) {
    try {
      const { name, email, password, currency } = req.body;
      const result = await AuthService.register({ name, email, password, currency });
      res.status(201).json({
        success: true,
        data: result
      });
    } catch (err: any) {
      res.status(400).json({
        success: false,
        error: err.message
      });
    }
  }

  static async login(req: Request, res: Response, next: NextFunction) {
    try {
      const { email, password } = req.body;
      const result = await AuthService.login(email, password);
      res.json({
        success: true,
        data: result
      });
    } catch (err: any) {
      res.status(401).json({
        success: false,
        error: err.message
      });
    }
  }

  static async me(req: AuthRequest, res: Response) {
    if (!req.user) {
      return res.status(401).json({ success: false, error: 'Unauthorized' });
    }
    const { passwordHash, ...safeUser } = req.user;
    res.json({
      success: true,
      data: safeUser
    });
  }

  static async changePassword(req: AuthRequest, res: Response) {
    try {
      const { currentPassword, newPassword } = req.body;
      await AuthService.changePassword(req.user!.id, currentPassword, newPassword);
      res.json({
        success: true,
        message: 'Password updated successfully'
      });
    } catch (err: any) {
      res.status(400).json({
        success: false,
        error: err.message
      });
    }
  }

  static async forgotPassword(req: Request, res: Response) {
    const { email } = req.body;
    const user = UserModel.findByEmail(email);
    // Return friendly response without exposing user presence
    res.json({
      success: true,
      message: 'If an account exists with this email, password reset instructions have been generated.'
    });
  }
}
