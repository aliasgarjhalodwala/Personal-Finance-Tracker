import { Response } from 'express';
import { AuthRequest } from '../middlewares/auth.middleware.js';
import { BudgetService } from '../services/budget.service.js';
import { toMinorUnits } from '../utils/currency.js';
import { getMonthKey } from '../utils/date.js';

export class BudgetController {
  static async list(req: AuthRequest, res: Response) {
    try {
      const month = (req.query.month as string) || getMonthKey(new Date());
      const budgets = BudgetService.listForMonth(req.user!.id, month);
      res.json({
        success: true,
        data: budgets,
        month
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
      const { categoryId, amount, amountInMinorUnits, month, alertThreshold } = req.body;
      const minorAmount = amountInMinorUnits !== undefined
        ? amountInMinorUnits
        : toMinorUnits(amount);

      const budget = BudgetService.create({
        userId: req.user!.id,
        categoryId,
        amount: minorAmount,
        month: month || getMonthKey(new Date()),
        alertThreshold: alertThreshold ? Number(alertThreshold) : 80
      });

      res.status(201).json({
        success: true,
        data: budget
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
      const { amount, amountInMinorUnits, alertThreshold, categoryId } = req.body;
      const updates: any = {};

      if (amountInMinorUnits !== undefined) {
        updates.amount = amountInMinorUnits;
      } else if (amount !== undefined) {
        updates.amount = toMinorUnits(amount);
      }

      if (alertThreshold !== undefined) {
        updates.alertThreshold = Number(alertThreshold);
      }

      if (categoryId) {
        updates.categoryId = categoryId;
      }

      const budget = BudgetService.update(String(req.params.id), req.user!.id, updates);
      res.json({
        success: true,
        data: budget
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
      BudgetService.delete(String(req.params.id), req.user!.id);
      res.json({
        success: true,
        message: 'Budget deleted successfully'
      });
    } catch (err: any) {
      res.status(400).json({
        success: false,
        error: err.message
      });
    }
  }
}
