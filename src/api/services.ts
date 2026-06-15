import { Driver, Invoice, LedgerItem, PaginatedResponse, Service, Vehicle } from '../types';
import apiClient from './client';

// Services
export const servicesApi = {
  getAll: async (params?: { active_only?: boolean; search?: string }): Promise<Service[]> => {
    const res = await apiClient.get('/admin/services', { params });
    return res.data.data ?? res.data;
  },
  create: async (data: Partial<Service>): Promise<Service> => {
    const res = await apiClient.post('/admin/services', data);
    return res.data;
  },
  update: async (id: number, data: Partial<Service>): Promise<Service> => {
    const res = await apiClient.put(`/admin/services/${id}`, data);
    return res.data;
  },
  delete: async (id: number): Promise<void> => {
    await apiClient.delete(`/admin/services/${id}`);
  },
};

// Drivers
export const driversApi = {
  getAll: async (params?: { active_only?: boolean; search?: string }): Promise<Driver[]> => {
    const res = await apiClient.get('/admin/drivers', { params });
    return res.data.data ?? res.data;
  },
  create: async (data: Partial<Driver> & { email?: string; password?: string }): Promise<Driver> => {
    const res = await apiClient.post('/admin/drivers', data);
    return res.data;
  },
  update: async (id: number, data: Partial<Driver> & { password?: string }): Promise<Driver> => {
    const res = await apiClient.put(`/admin/drivers/${id}`, data);
    return res.data;
  },
  delete: async (id: number): Promise<void> => {
    await apiClient.delete(`/admin/drivers/${id}`);
  },
};

// Vehicles
export const vehiclesApi = {
  getAll: async (params?: { active_only?: boolean; type?: string }): Promise<Vehicle[]> => {
    const res = await apiClient.get('/admin/vehicles', { params });
    return res.data.data ?? res.data;
  },
  create: async (data: Partial<Vehicle>): Promise<Vehicle> => {
    const res = await apiClient.post('/admin/vehicles', data);
    return res.data;
  },
  update: async (id: number, data: Partial<Vehicle>): Promise<Vehicle> => {
    const res = await apiClient.put(`/admin/vehicles/${id}`, data);
    return res.data;
  },
  delete: async (id: number): Promise<void> => {
    await apiClient.delete(`/admin/vehicles/${id}`);
  },
};

// Invoices
export const invoicesApi = {
  getAll: async (params?: { status?: string; client_id?: number; page?: number }): Promise<PaginatedResponse<Invoice>> => {
    const res = await apiClient.get('/admin/invoices', { params });
    return res.data;
  },
  getOne: async (id: number): Promise<Invoice> => {
    const res = await apiClient.get(`/admin/invoices/${id}`);
    return res.data;
  },
  create: async (data: { client_id: number; from_date: string; to_date: string; notes?: string }): Promise<Invoice> => {
    const res = await apiClient.post('/admin/invoices', data);
    return res.data;
  },
  delete: async (id: number): Promise<void> => {
    await apiClient.delete(`/admin/invoices/${id}`);
  },
  // Client
  getClientInvoices: async (params?: { page?: number }): Promise<PaginatedResponse<Invoice>> => {
    const res = await apiClient.get('/client/invoices', { params });
    return res.data;
  },
};

// Ledger (client)
export const ledgerApi = {
  getClientLedger: async (): Promise<LedgerItem[]> => {
    const res = await apiClient.get('/client/ledger');
    return res.data;
  },
};
