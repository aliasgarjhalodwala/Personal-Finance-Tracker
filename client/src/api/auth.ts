import { apiRequest } from './client';
import { User } from '../types';

export interface AuthResponse {
  token: string;
  user: User;
}

export const authApi = {
  login: (email: string, password: string): Promise<AuthResponse> =>
    apiRequest('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password })
    }),

  register: (name: string, email: string, password: string, currency: string = 'INR'): Promise<AuthResponse> =>
    apiRequest('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ name, email, password, currency })
    }),

  getMe: (): Promise<User> =>
    apiRequest('/auth/me'),

  changePassword: (currentPassword: string, newPassword: string): Promise<{ success: boolean; message: string }> =>
    apiRequest('/auth/change-password', {
      method: 'POST',
      body: JSON.stringify({ currentPassword, newPassword })
    }),

  forgotPassword: (email: string): Promise<{ success: boolean; message: string }> =>
    apiRequest('/auth/forgot-password', {
      method: 'POST',
      body: JSON.stringify({ email })
    }),

  updateProfile: (updates: Partial<User>): Promise<User> =>
    apiRequest('/user/profile', {
      method: 'PUT',
      body: JSON.stringify(updates)
    })
};
