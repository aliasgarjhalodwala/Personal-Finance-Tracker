import { Response } from 'express';
import { AuthRequest } from '../middlewares/auth.middleware.js';
import { ExportService } from '../services/export.service.js';
import { toMinorUnits } from '../utils/currency.js';

export class ExportController {
  static async exportCSV(req: AuthRequest, res: Response) {
    try {
      const { type, categoryId, startDate, endDate, minAmount, maxAmount, paymentMethod } = req.query;

      const csvData = ExportService.exportCSV({
        userId: req.user!.id,
        type: type as any,
        categoryId: categoryId as string,
        startDate: startDate as string,
        endDate: endDate as string,
        minAmount: minAmount ? toMinorUnits(Number(minAmount)) : undefined,
        maxAmount: maxAmount ? toMinorUnits(Number(maxAmount)) : undefined,
        paymentMethod: paymentMethod as string
      });

      const filename = `transactions_export_${new Date().toISOString().split('T')[0]}.csv`;
      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
      res.send(csvData);
    } catch (err: any) {
      res.status(400).json({
        success: false,
        error: err.message
      });
    }
  }

  static async exportJSON(req: AuthRequest, res: Response) {
    try {
      const { type, categoryId, startDate, endDate, minAmount, maxAmount, paymentMethod } = req.query;

      const jsonData = ExportService.exportJSON({
        userId: req.user!.id,
        type: type as any,
        categoryId: categoryId as string,
        startDate: startDate as string,
        endDate: endDate as string,
        minAmount: minAmount ? toMinorUnits(Number(minAmount)) : undefined,
        maxAmount: maxAmount ? toMinorUnits(Number(maxAmount)) : undefined,
        paymentMethod: paymentMethod as string
      });

      res.setHeader('Content-Type', 'application/json');
      res.setHeader('Content-Disposition', `attachment; filename="transactions_${new Date().toISOString().split('T')[0]}.json"`);
      res.json(jsonData);
    } catch (err: any) {
      res.status(400).json({
        success: false,
        error: err.message
      });
    }
  }
}
