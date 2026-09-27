import { apiRequest } from './client';
import { Transaction } from '../types';

export interface TransactionFilterParams {
  type?: 'expense' | 'income' | 'all';
  categoryId?: string;
  startDate?: string;
  endDate?: string;
  minAmount?: number;
  maxAmount?: number;
  paymentMethod?: string;
  search?: string;
  page?: number;
  limit?: number;
  sortBy?: 'newest' | 'oldest' | 'highest' | 'lowest';
}

export interface TransactionListResponse {
  data: Transaction[];
  pagination: {
    total: number;
    page: number;
    totalPages: number;
  };
}

export const transactionsApi = {
  list: async (params: TransactionFilterParams = {}): Promise<Transaction[]> => {
    const query = new URLSearchParams();
    Object.entries(params).forEach(([key, val]) => {
      if (val !== undefined && val !== null && val !== '') {
        query.append(key, String(val));
      }
    });
    const endpoint = `/transactions${query.toString() ? `?${query.toString()}` : ''}`;
    return apiRequest<Transaction[]>(endpoint);
  },

  getById: (id: string): Promise<Transaction> =>
    apiRequest(`/transactions/${id}`),

  create: (data: {
    type: 'expense' | 'income';
    amount: number; // in major or minor units
    amountInMinorUnits?: number;
    title: string;
    categoryId: string;
    paymentMethod?: string;
    date: string;
    time?: string;
    notes?: string;
    tags?: string[];
    receiptUrl?: string;
    isRecurring?: boolean;
  }): Promise<Transaction> =>
    apiRequest('/transactions', {
      method: 'POST',
      body: JSON.stringify(data)
    }),

  update: (id: string, updates: Partial<Transaction> & { amountInMinorUnits?: number }): Promise<Transaction> =>
    apiRequest(`/transactions/${id}`, {
      method: 'PUT',
      body: JSON.stringify(updates)
    }),

  delete: (id: string): Promise<{ success: boolean; message: string }> =>
    apiRequest(`/transactions/${id}`, {
      method: 'DELETE'
    })
};
