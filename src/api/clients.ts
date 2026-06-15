import { Client, PaginatedResponse } from '../types';
import apiClient from './client';

export const clientsApi = {
  getAll: async (params?: { search?: string; page?: number }): Promise<PaginatedResponse<Client>> => {
    const res = await apiClient.get('/admin/clients', { params });
    return res.data;
  },

  getOne: async (id: number): Promise<Client> => {
    const res = await apiClient.get(`/admin/clients/${id}`);
    return res.data;
  },

  create: async (data: {
    name: string;
    mobile: string;
    password: string;
    email?: string;
    village?: string;
    address?: string;
  }): Promise<Client> => {
    const res = await apiClient.post('/admin/clients', data);
    return res.data;
  },

  update: async (id: number, data: Partial<Client> & { password?: string }): Promise<Client> => {
    const res = await apiClient.put(`/admin/clients/${id}`, data);
    return res.data;
  },

  delete: async (id: number): Promise<void> => {
    await apiClient.delete(`/admin/clients/${id}`);
  },
};
