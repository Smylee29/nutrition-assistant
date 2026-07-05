// src/api/progressService.js
import api from './axiosInstance';

export const logProgress = (data) =>
  api.post('/progress', data);

export const getMyProgress = ({ limit = 30, startDate, endDate } = {}) => {
  const params = new URLSearchParams({ limit });
  if (startDate) params.append('startDate', startDate);
  if (endDate)   params.append('endDate',   endDate);
  return api.get(`/progress?${params}`);
};

export const getUserProgress = (userId) =>
  api.get(`/progress/user/${userId}`);

export const deleteProgressLog = (id) =>
  api.delete(`/progress/${id}`);
