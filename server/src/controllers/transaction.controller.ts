import { Response } from 'express';
import { AuthRequest } from '../middlewares/auth.middleware.js';
import { TransactionService } from '../services/transaction.service.js';
import { toMinorUnits } from '../utils/currency.js';

export class TransactionController {
  static async create(req: AuthRequest, res: Response) {
    try {
      const {
        type,
        amount,
        amountInMinorUnits,
        title,
        categoryId,
        paymentMethod,
        date,
        time,
        notes,
        tags,
        receiptUrl,
        isRecurring
      } = req.body;

      const minorAmount = amountInMinorUnits !== undefined
        ? amountInMinorUnits
        : toMinorUnits(amount);

      const tx = TransactionService.create({
        userId: req.user!.id,
        type,
        amount: minorAmount,
        title,
        categoryId,
        paymentMethod,
        date: date || new Date().toISOString().split('T')[0],
        time,
        notes,
        tags,
        receiptUrl,
        isRecurring
      });

      res.status(201).json({
        success: true,
        data: tx
      });
    } catch (err: any) {
      res.status(400).json({
        success: false,
        error: err.message
      });
    }
  }

  static async list(req: AuthRequest, res: Response) {
    try {
      const {
        type,
        categoryId,
        startDate,
        endDate,
        minAmount,
        maxAmount,
        paymentMethod,
        search,
        page,
        limit,
        sortBy
      } = req.query;

      const result = TransactionService.list({
        userId: req.user!.id,
        type: type as any,
        categoryId: categoryId as string,
        startDate: startDate as string,
        endDate: endDate as string,
        minAmount: minAmount ? toMinorUnits(Number(minAmount)) : undefined,
        maxAmount: maxAmount ? toMinorUnits(Number(maxAmount)) : undefined,
        paymentMethod: paymentMethod as string,
        search: search as string,
        page: page ? parseInt(page as string, 10) : 1,
        limit: limit ? parseInt(limit as string, 10) : 20,
        sortBy: sortBy as any
      });

      res.json({
        success: true,
        data: result.transactions,
        pagination: {
          total: result.total,
          page: result.page,
          totalPages: result.totalPages
        }
      });
    } catch (err: any) {
      res.status(400).json({
        success: false,
        error: err.message
      });
    }
  }

  static async getById(req: AuthRequest, res: Response) {
    try {
      const tx = TransactionService.getById(String(req.params.id), req.user!.id);
      res.json({
        success: true,
        data: tx
      });
    } catch (err: any) {
      res.status(404).json({
        success: false,
        error: err.message
      });
    }
  }

  static async update(req: AuthRequest, res: Response) {
    try {
      const { amount, amountInMinorUnits, ...rest } = req.body;
      const updates: any = { ...rest };

      if (amountInMinorUnits !== undefined) {
        updates.amount = amountInMinorUnits;
      } else if (amount !== undefined) {
        updates.amount = toMinorUnits(amount);
      }

      const tx = TransactionService.update(String(req.params.id), req.user!.id, updates);
      res.json({
        success: true,
        data: tx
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
      TransactionService.delete(String(req.params.id), req.user!.id);
      res.json({
        success: true,
        message: 'Transaction deleted successfully'
      });
    } catch (err: any) {
      res.status(400).json({
        success: false,
        error: err.message
      });
    }
  }
}
