import apiClient from './client';

export const challengesApi = {
  getAll: async (params?: any) => {
    const response = await apiClient.get('/challenges', { params });
    return response.data;
  },

  getById: async (id: number) => {
    const response = await apiClient.get(`/challenges/${id}`);
    return response.data;
  },

  submit: async (challengeId: number, data: any) => {
    const response = await apiClient.post(`/challenges/${challengeId}/submit`, data);
    return response.data;
  },

  getSubmissions: async (challengeId: number, status?: string) => {
    const response = await apiClient.get(`/challenges/${challengeId}/submissions`, {
      params: { status },
    });
    return response.data;
  },
};
