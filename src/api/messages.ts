import apiClient from './client';

export interface Message {
  id: number;
  sender_id: number;
  receiver_id: number;
  client_id: number;
  message: string;
  is_read: boolean;
  created_at: string;
  sender?: { id: number; name: string };
  receiver?: { id: number; name: string };
  client?: { id: number; name: string; mobile: string };
}

export const messagesApi = {
  getAll: async (): Promise<any> => {
    const res = await apiClient.get('/admin/messages');
    return res.data;
  },
  getThread: async (clientId: number): Promise<Message[]> => {
    const res = await apiClient.get(`/admin/messages/${clientId}`);
    return res.data;
  },
  reply: async (clientId: number, message: string): Promise<void> => {
    await apiClient.post(`/admin/messages/${clientId}/reply`, { message });
  },
  getClientThread: async (): Promise<{ messages: Message[]; admin?: { id: number; name: string } }> => {
    const res = await apiClient.get('/client/messages');
    return res.data;
  },
  sendClientMessage: async (message: string): Promise<Message> => {
    const res = await apiClient.post('/client/messages', { message });
    return res.data;
  },
};
