import { PaginatedResponse, Payment } from '../types';
import apiClient from './client';

export const paymentsApi = {
  getAll: async (params?: {
    client_id?: number;
    from_date?: string;
    to_date?: string;
    method?: string;
    page?: number;
  }): Promise<PaginatedResponse<Payment>> => {
    const res = await apiClient.get('/admin/payments', { params });
    return res.data;
  },

  create: async (data: {
    client_id: number;
    amount: number;
    payment_date: string;
    payment_method: string;
    reference_no?: string;
    notes?: string;
  }): Promise<Payment> => {
    const res = await apiClient.post('/admin/payments', data);
    return res.data;
  },

  update: async (id: number, data: Partial<Payment>): Promise<Payment> => {
    const res = await apiClient.put(`/admin/payments/${id}`, data);
    return res.data;
  },

  delete: async (id: number): Promise<void> => {
    await apiClient.delete(`/admin/payments/${id}`);
  },

  // Client
  getClientPayments: async (params?: { page?: number }): Promise<PaginatedResponse<Payment>> => {
    const res = await apiClient.get('/client/payments', { params });
    return res.data;
  },
};
