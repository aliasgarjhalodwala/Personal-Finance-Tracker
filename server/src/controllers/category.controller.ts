import { Response } from 'express';
import { AuthRequest } from '../middlewares/auth.middleware.js';
import { CategoryModel } from '../models/Category.js';

export class CategoryController {
  static async list(req: AuthRequest, res: Response) {
    try {
      const categories = CategoryModel.listForUser(req.user!.id);
      res.json({
        success: true,
        data: categories
      });
    } catch (err: any) {
      res.status(400).json({
        success: false,
        error: err.message
      });
    }
  }

  static async create(req: AuthRequest, res: Response) {
    try {
      const { name, icon, color, type } = req.body;
      const category = CategoryModel.create({
        userId: req.user!.id,
        name,
        icon: icon || 'more-horizontal',
        color: color || '#64748B',
        type: type || 'expense'
      });

      res.status(201).json({
        success: true,
        data: category
      });
    } catch (err: any) {
      res.status(400).json({
        success: false,
        error: err.message
      });
    }
  }

  static async update(req: AuthRequest, res: Response) {
    try {
      const { name, icon, color, type } = req.body;
      const category = CategoryModel.update(String(req.params.id), req.user!.id, {
        name,
        icon,
        color,
        type
      });

      if (!category) {
        return res.status(404).json({
          success: false,
          error: 'Category not found or unauthorized'
        });
      }

      res.json({
        success: true,
        data: category
      });
    } catch (err: any) {
      res.status(400).json({
        success: false,
        error: err.message
      });
    }
  }

  static async delete(req: AuthRequest, res: Response) {
    try {
      CategoryModel.delete(String(req.params.id), req.user!.id);
      res.json({
        success: true,
        message: 'Category deleted successfully'
      });
    } catch (err: any) {
      res.status(400).json({
        success: false,
        error: err.message
      });
    }
  }
}
