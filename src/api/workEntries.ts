import { PaginatedResponse, WorkEntry } from '../types';
import apiClient from './client';

export const workEntriesApi = {
  getAll: async (params?: {
    client_id?: number;
    service_id?: number;
    from_date?: string;
    to_date?: string;
    page?: number;
  }): Promise<PaginatedResponse<WorkEntry>> => {
    const res = await apiClient.get('/admin/work-entries', { params });
    return res.data;
  },

  getOne: async (id: number): Promise<WorkEntry> => {
    const res = await apiClient.get(`/admin/work-entries/${id}`);
    return res.data;
  },

  create: async (data: {
    client_id: number;
    service_id: number;
    work_date: string;
    quantity: number;
    rate: number;
    tractor_id?: number;
    driver_id?: number;
    notes?: string;
    location?: string;
    village?: string;
  }): Promise<WorkEntry> => {
    const res = await apiClient.post('/admin/work-entries', data);
    return res.data;
  },

  update: async (id: number, data: Partial<WorkEntry>): Promise<WorkEntry> => {
    const res = await apiClient.put(`/admin/work-entries/${id}`, data);
    return res.data;
  },

  delete: async (id: number): Promise<void> => {
    await apiClient.delete(`/admin/work-entries/${id}`);
  },

  getServiceRate: async (serviceId: number): Promise<{ rate: number; unit: string }> => {
    const res = await apiClient.get(`/admin/service-rate/${serviceId}`);
    return res.data;
  },

  // Driver
  getDriverHistory: async (params?: { from_date?: string; to_date?: string; page?: number }): Promise<PaginatedResponse<WorkEntry>> => {
    const res = await apiClient.get('/driver/work-history', { params });
    return res.data;
  },

  uploadPhoto: async (workEntryId: number, formData: FormData): Promise<void> => {
    await apiClient.post(`/driver/work-entries/${workEntryId}/upload-photo`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },

  uploadAdminPhotos: async (workEntryId: number, formData: FormData): Promise<WorkEntry> => {
    const res = await apiClient.post(`/admin/work-entries/${workEntryId}`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
      params: { _method: 'PUT' },
    });
    return res.data;
  },

  deletePhoto: async (photoId: number): Promise<void> => {
    await apiClient.delete(`/admin/work-photos/${photoId}`);
  },

  // Client
  getClientHistory: async (params?: { page?: number }): Promise<PaginatedResponse<WorkEntry>> => {
    const res = await apiClient.get('/client/work-history', { params });
    return res.data;
  },
};
