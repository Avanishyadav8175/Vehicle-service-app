import { User } from '../types';
import apiClient from './client';

export interface LoginPayload {
  login: string;
  password: string;
  remember?: boolean;
}

export interface LoginResponse {
  token: string;
  user: User;
}

export const authApi = {
  login: async (payload: LoginPayload): Promise<LoginResponse> => {
    const res = await apiClient.post('/login', payload);
    return res.data;
  },

  logout: async (): Promise<void> => {
    await apiClient.post('/logout');
  },

  getUser: async (): Promise<User> => {
    const res = await apiClient.get('/user');
    return res.data;
  },

  updateProfile: async (data: Partial<User>): Promise<User> => {
    const res = await apiClient.post('/profile', data);
    return res.data;
  },

  changePassword: async (data: {
    current_password: string;
    password: string;
    password_confirmation: string;
  }): Promise<void> => {
    await apiClient.post('/profile/password', data);
  },
};
