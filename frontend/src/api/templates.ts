import apiClient from './client';

export const templatesApi = {
  getAll: async (params?: any) => {
    const response = await apiClient.get('/templates', { params });
    return response.data;
  },

  getById: async (id: number) => {
    const response = await apiClient.get(`/templates/${id}`);
    return response.data;
  },
};
