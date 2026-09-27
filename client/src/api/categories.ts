import { apiRequest } from './client';
import { Category } from '../types';

export const categoriesApi = {
  list: (): Promise<Category[]> =>
    apiRequest('/categories'),

  create: (data: {
    name: string;
    icon: string;
    color: string;
    type: 'expense' | 'income';
  }): Promise<Category> =>
    apiRequest('/categories', {
      method: 'POST',
      body: JSON.stringify(data)
    }),

  update: (id: string, updates: Partial<Category>): Promise<Category> =>
    apiRequest(`/categories/${id}`, {
      method: 'PUT',
      body: JSON.stringify(updates)
    }),

  delete: (id: string): Promise<{ success: boolean; message: string }> =>
    apiRequest(`/categories/${id}`, {
      method: 'DELETE'
    })
};
