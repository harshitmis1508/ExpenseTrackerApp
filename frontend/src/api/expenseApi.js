import apiClient from './axiosConfig';

export const expenseApi = {
  getAll: () => apiClient.get('/expenses').then((res) => res.data),
  getByDateRange: (startDate, endDate) =>
    apiClient.get('/expenses', { params: { startDate, endDate } }).then((res) => res.data),
  create: (payload) => apiClient.post('/expenses', payload).then((res) => res.data),
  update: (id, payload) => apiClient.put(`/expenses/${id}`, payload).then((res) => res.data),
  remove: (id) => apiClient.delete(`/expenses/${id}`).then((res) => res.data),
  getDashboardSummary: () => apiClient.get('/dashboard/summary').then((res) => res.data),
};
