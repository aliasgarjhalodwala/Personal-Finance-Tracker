import { apiRequest } from './client';
import { DashboardSummary, InsightsData } from '../types';

export const reportsApi = {
  getDashboard: (month?: string): Promise<DashboardSummary> =>
    apiRequest(`/reports/dashboard${month ? `?month=${month}` : ''}`),

  getInsights: (month?: string): Promise<InsightsData> =>
    apiRequest(`/reports/insights${month ? `?month=${month}` : ''}`)
};
