import { Client, Payment, WorkEntry } from '../types';
import apiClient from './client';

export interface ReportParams {
  type?: 'daily' | 'monthly' | 'custom';
  client_id?: number;
  date?: string;
  month?: string;
  from_date?: string;
  to_date?: string;
}

export interface ReportData {
  work_entries: WorkEntry[];
  payments: Payment[];
  total_work: number;
  total_payment: number;
  clients: Client[];
  filters: Record<string, string | number | null>;
}

export interface AdminLedgerData {
  client: Client;
  from_date: string;
  to_date: string;
  ledger: Array<{ date: string; type: 'work' | 'payment'; data: WorkEntry | Payment; balance: number }>;
  total_work: number;
  total_paid: number;
  balance_due: number;
}

export const reportsApi = {
  getReport: async (params?: ReportParams): Promise<ReportData> => {
    const res = await apiClient.get('/admin/reports', { params });
    return res.data;
  },

  getClientLedger: async (clientId: number, params?: { from_date?: string; to_date?: string }): Promise<AdminLedgerData> => {
    const res = await apiClient.get(`/admin/reports/ledger/${clientId}`, { params });
    return res.data;
  },
};
