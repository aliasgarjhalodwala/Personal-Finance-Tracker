import { stringify } from 'csv-stringify/sync';
import { TransactionModel, TransactionFilterOptions } from '../models/Transaction.js';
import { fromMinorUnits } from '../utils/currency.js';

export class ExportService {
  static exportCSV(options: TransactionFilterOptions): string {
    const { transactions } = TransactionModel.query({
      ...options,
      page: 1,
      limit: 10000 // All matching for export
    });

    const records = transactions.map((t) => ({
      ID: t.id,
      Date: t.date,
      Time: t.time || '',
      Type: t.type.toUpperCase(),
      Title: t.title,
      Category: t.category?.name || 'Uncategorized',
      'Amount (INR)': fromMinorUnits(t.amount).toFixed(2),
      'Payment Method': t.paymentMethod,
      Notes: t.notes || '',
      Tags: t.tags.join('; '),
      Recurring: t.isRecurring ? 'Yes' : 'No'
    }));

    return stringify(records, {
      header: true
    });
  }

  static exportJSON(options: TransactionFilterOptions) {
    const { transactions } = TransactionModel.query({
      ...options,
      page: 1,
      limit: 10000
    });

    return transactions.map((t) => ({
      ...t,
      amountMajorUnits: fromMinorUnits(t.amount)
    }));
  }
}
