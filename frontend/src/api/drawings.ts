import apiClient from './client';

export const drawingsApi = {
  create: async (formData: FormData) => {
    const response = await apiClient.post('/drawings', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },

  getAll: async (params?: any) => {
    const response = await apiClient.get('/drawings', { params });
    return response.data;
  },

  getById: async (id: number) => {
    const response = await apiClient.get(`/drawings/${id}`);
    return response.data;
  },

  update: async (id: number, data: any) => {
    const response = await apiClient.put(`/drawings/${id}`, data);
    return response.data;
  },

  delete: async (id: number) => {
    const response = await apiClient.delete(`/drawings/${id}`);
    return response.data;
  },
};
