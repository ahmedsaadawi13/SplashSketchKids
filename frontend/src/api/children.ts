import apiClient from './client';

export const childrenApi = {
  create: async (data: any) => {
    const response = await apiClient.post('/children', data);
    return response.data;
  },

  getAll: async (params?: any) => {
    const response = await apiClient.get('/children', { params });
    return response.data;
  },

  getById: async (id: number) => {
    const response = await apiClient.get(`/children/${id}`);
    return response.data;
  },

  update: async (id: number, data: any) => {
    const response = await apiClient.put(`/children/${id}`, data);
    return response.data;
  },

  delete: async (id: number) => {
    const response = await apiClient.delete(`/children/${id}`);
    return response.data;
  },
};
