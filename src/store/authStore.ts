import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { User } from '../types';
import { setLocale } from '../utils/i18n';

interface AuthStore {
  token: string | null;
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  setAuth: (token: string, user: User) => Promise<void>;
  clearAuth: () => Promise<void>;
  loadFromStorage: () => Promise<void>;
  updateUser: (user: User) => void;
}

export const useAuthStore = create<AuthStore>((set) => ({
  token: null,
  user: null,
  isLoading: true,
  isAuthenticated: false,

  setAuth: async (token, user) => {
    await Promise.all([
      AsyncStorage.setItem('auth_token', token),
      AsyncStorage.setItem('auth_user', JSON.stringify(user)),
    ]);
    if (user.locale) setLocale(user.locale);
    set({ token, user, isAuthenticated: true, isLoading: false });
  },

  clearAuth: async () => {
    await AsyncStorage.multiRemove(['auth_token', 'auth_user']);
    set({ token: null, user: null, isAuthenticated: false, isLoading: false });
  },

  loadFromStorage: async () => {
    // Max 1 second wait — uske baad login screen dikhao
    const timeout = new Promise<void>((resolve) => setTimeout(resolve, 1000));

    const load = async () => {
      try {
        const results = await AsyncStorage.multiGet(['auth_token', 'auth_user']);
        const tokenVal = results[0][1];
        const userStr = results[1][1];
        if (tokenVal && userStr) {
          const userVal = JSON.parse(userStr) as User;
          if (userVal.locale) setLocale(userVal.locale);
          set({ token: tokenVal, user: userVal, isAuthenticated: true });
        }
      } catch {
        // storage error — go to login
      } finally {
        set({ isLoading: false });
      }
    };

    // Jo pehle complete ho — woh win kare
    await Promise.race([load(), timeout.then(() => set({ isLoading: false }))]);
  },

  updateUser: (user) => {
    AsyncStorage.setItem('auth_user', JSON.stringify(user));
    if (user.locale) setLocale(user.locale);
    set({ user });
  },
}));
