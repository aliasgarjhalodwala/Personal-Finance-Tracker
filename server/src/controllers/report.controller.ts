import { Response } from 'express';
import { AuthRequest } from '../middlewares/auth.middleware.js';
import { ReportService } from '../services/report.service.js';
import { getMonthKey } from '../utils/date.js';

export class ReportController {
  static async getDashboard(req: AuthRequest, res: Response) {
    try {
      const month = (req.query.month as string) || getMonthKey(new Date());
      const summary = ReportService.getDashboardSummary(req.user!.id, month);
      res.json({
        success: true,
        data: summary
      });
    } catch (err: any) {
      res.status(400).json({
        success: false,
        error: err.message
      });
    }
  }

  static async getInsights(req: AuthRequest, res: Response) {
    try {
      const month = (req.query.month as string) || getMonthKey(new Date());
      const insights = ReportService.getInsights(req.user!.id, month);
      res.json({
        success: true,
        data: insights
      });
    } catch (err: any) {
      res.status(400).json({
        success: false,
        error: err.message
      });
    }
  }
}
