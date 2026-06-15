import { Client } from '../types';
import apiClient from './client';

export interface Reminder {
  id: number;
  admin_id: number;
  client_id: number;
  type: string;
  message: string;
  is_sent: boolean;
  sent_at?: string;
  created_at: string;
  client?: Client;
}

export interface ClientWithDue extends Client {
  total_work: number;
  total_paid: number;
  due: number;
}

export const remindersApi = {
  getAll: async (): Promise<{ clients: ClientWithDue[]; reminders: Reminder[] }> => {
    const res = await apiClient.get('/admin/reminders');
    return Array.isArray(res.data) ? { clients: res.data, reminders: [] } : res.data;
  },

  send: async (clientId: number, customMessage?: string): Promise<{ message: string; whatsapp: string; reminder: Reminder }> => {
    const res = await apiClient.post(`/admin/reminders/send/${clientId}`, customMessage ? { custom_message: customMessage } : {});
    return res.data;
  },

  bulk: async (): Promise<{ message: string; count: number }> => {
    const res = await apiClient.post('/admin/reminders/bulk');
    return res.data;
  },
};
