import { BudgetModel } from '../models/Budget.js';
import { NotificationModel } from '../models/Notification.js';
import { formatCurrency } from '../utils/currency.js';
import { formatMonthDisplay } from '../utils/date.js';

export class NotificationService {
  static checkBudgetAlerts(userId: string, categoryId: string, transactionDate: string) {
    try {
      const month = transactionDate.slice(0, 7); // YYYY-MM
      const budgets = BudgetModel.listForMonth(userId, month);
      const budget = budgets.find((b) => b.categoryId === categoryId);

      if (!budget || !budget.spent || !budget.amount) {
        return;
      }

      const catName = budget.category?.name || 'Category';
      const monthDisplay = formatMonthDisplay(budget.month);

      if (budget.percentage && budget.percentage > 100) {
        // Budget exceeded
        NotificationModel.create({
          userId,
          title: `Over Budget Alert: ${catName}`,
          message: `You have spent ${formatCurrency(budget.spent)} of your ${formatCurrency(budget.amount)} budget (${budget.percentage}%) for ${monthDisplay}.`,
          type: 'budget_exceeded',
          data: { budgetId: budget.id, categoryId, month: budget.month }
        });
      } else if (budget.percentage && budget.percentage >= budget.alertThreshold) {
        // Budget threshold reached
        NotificationModel.create({
          userId,
          title: `Budget Warning: ${catName}`,
          message: `You have reached ${budget.percentage}% of your ${catName} budget for ${monthDisplay} (${formatCurrency(budget.spent)} / ${formatCurrency(budget.amount)}).`,
          type: 'budget_warning',
          data: { budgetId: budget.id, categoryId, month: budget.month }
        });
      }
    } catch (err) {
      console.error('Error checking budget alerts:', err);
    }
  }
}
