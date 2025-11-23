import apiClient from './client';

export const authApi = {
  register: async (data: {
    tenant_name: string;
    tenant_type: string;
    admin_name: string;
    admin_email: string;
    admin_password: string;
  }) => {
    const response = await apiClient.post('/auth/register-tenant', data);
    return response.data;
  },

  login: async (email: string, password: string) => {
    const response = await apiClient.post('/auth/login', { email, password });
    return response.data;
  },

  logout: async () => {
    const response = await apiClient.post('/auth/logout');
    return response.data;
  },

  me: async () => {
    const response = await apiClient.get('/auth/me');
    return response.data;
  },
};
