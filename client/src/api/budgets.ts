import { apiRequest } from './client';
import { Budget } from '../types';

export const budgetsApi = {
  list: (month?: string): Promise<Budget[]> =>
    apiRequest(`/budgets${month ? `?month=${month}` : ''}`),

  create: (data: {
    categoryId: string;
    amount: number; // in major or minor units
    amountInMinorUnits?: number;
    month?: string;
    alertThreshold?: number;
  }): Promise<Budget> =>
    apiRequest('/budgets', {
      method: 'POST',
      body: JSON.stringify(data)
    }),

  update: (id: string, updates: Partial<Budget> & { amountInMinorUnits?: number }): Promise<Budget> =>
    apiRequest(`/budgets/${id}`, {
      method: 'PUT',
      body: JSON.stringify(updates)
    }),

  delete: (id: string): Promise<{ success: boolean; message: string }> =>
    apiRequest(`/budgets/${id}`, {
      method: 'DELETE'
    })
};
