import { BudgetModel, IBudget } from '../models/Budget.js';
import { CategoryModel } from '../models/Category.js';

export class BudgetService {
  static create(data: {
    userId: string;
    categoryId: string;
    amount: number;
    month: string;
    alertThreshold?: number;
  }): IBudget {
    if (data.amount <= 0) {
      throw new Error('Budget amount must be greater than zero.');
    }

    const category = CategoryModel.findById(data.categoryId, data.userId);
    if (!category) {
      throw new Error('Invalid category selected for budget.');
    }

    return BudgetModel.create(data);
  }

  static listForMonth(userId: string, month: string): IBudget[] {
    return BudgetModel.listForMonth(userId, month);
  }

  static getById(id: string, userId: string): IBudget {
    const budget = BudgetModel.findById(id, userId);
    if (!budget) {
      throw new Error('Budget not found or unauthorized.');
    }
    return budget;
  }

  static update(
    id: string,
    userId: string,
    updates: Partial<Pick<IBudget, 'amount' | 'alertThreshold' | 'categoryId'>>
  ): IBudget {
    const existing = BudgetModel.findById(id, userId);
    if (!existing) {
      throw new Error('Budget not found or unauthorized.');
    }

    if (updates.amount !== undefined && updates.amount <= 0) {
      throw new Error('Budget amount must be greater than zero.');
    }

    if (updates.categoryId) {
      const category = CategoryModel.findById(updates.categoryId, userId);
      if (!category) {
        throw new Error('Invalid category selected for budget.');
      }
    }

    const updated = BudgetModel.update(id, userId, updates);
    if (!updated) {
      throw new Error('Failed to update budget.');
    }
    return updated;
  }

  static delete(id: string, userId: string): boolean {
    const existing = BudgetModel.findById(id, userId);
    if (!existing) {
      throw new Error('Budget not found or unauthorized.');
    }
    return BudgetModel.delete(id, userId);
  }
}
