import { ClientDashboard, DashboardData, DriverDashboard } from '../types';
import apiClient from './client';

export const dashboardApi = {
  getAdminDashboard: async (): Promise<DashboardData> => {
    const res = await apiClient.get('/admin/dashboard');
    return res.data;
  },

  getDriverDashboard: async (): Promise<DriverDashboard> => {
    const res = await apiClient.get('/driver/dashboard');
    return res.data;
  },

  getClientDashboard: async (): Promise<ClientDashboard> => {
    const res = await apiClient.get('/client/dashboard');
    return res.data;
  },

  getAnalytics: async (params?: {
    filter?: 'yearly' | 'monthly' | 'daily';
    year?: number;
    month?: number;
    date?: string;
  }): Promise<any> => {
    const res = await apiClient.get('/admin/analytics', { params });
    return res.data;
  },
};
