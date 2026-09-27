import { TransactionModel, ITransaction, TransactionFilterOptions } from '../models/Transaction.js';
import { CategoryModel } from '../models/Category.js';
import { NotificationService } from './notification.service.js';

export class TransactionService {
  static create(data: {
    userId: string;
    type: 'expense' | 'income';
    amount: number; // in minor units
    title: string;
    categoryId: string;
    paymentMethod?: string;
    date: string;
    time?: string;
    notes?: string;
    tags?: string[];
    receiptUrl?: string;
    isRecurring?: boolean;
  }): ITransaction {
    if (data.amount <= 0) {
      throw new Error('Transaction amount must be greater than zero.');
    }

    // Verify category exists and is accessible
    const category = CategoryModel.findById(data.categoryId, data.userId);
    if (!category) {
      throw new Error('Invalid category selected.');
    }

    const tx = TransactionModel.create({
      ...data,
      amount: Math.round(data.amount)
    });

    if (tx.type === 'expense') {
      NotificationService.checkBudgetAlerts(tx.userId, tx.categoryId, tx.date);
    }

    return tx;
  }

  static list(options: TransactionFilterOptions) {
    return TransactionModel.query(options);
  }

  static getById(id: string, userId: string): ITransaction {
    const tx = TransactionModel.findById(id, userId);
    if (!tx) {
      throw new Error('Transaction not found or unauthorized.');
    }
    return tx;
  }

  static update(
    id: string,
    userId: string,
    updates: Partial<Omit<ITransaction, 'id' | 'userId' | 'createdAt'>>
  ): ITransaction {
    const existing = TransactionModel.findById(id, userId);
    if (!existing) {
      throw new Error('Transaction not found or unauthorized.');
    }

    if (updates.categoryId) {
      const category = CategoryModel.findById(updates.categoryId, userId);
      if (!category) {
        throw new Error('Invalid category selected.');
      }
    }

    if (updates.amount !== undefined && updates.amount <= 0) {
      throw new Error('Transaction amount must be greater than zero.');
    }

    const updated = TransactionModel.update(id, userId, updates);
    if (!updated) {
      throw new Error('Failed to update transaction.');
    }

    if (updated.type === 'expense') {
      NotificationService.checkBudgetAlerts(updated.userId, updated.categoryId, updated.date);
    }

    return updated;
  }

  static delete(id: string, userId: string): boolean {
    const existing = TransactionModel.findById(id, userId);
    if (!existing) {
      throw new Error('Transaction not found or unauthorized.');
    }
    return TransactionModel.delete(id, userId);
  }
}
