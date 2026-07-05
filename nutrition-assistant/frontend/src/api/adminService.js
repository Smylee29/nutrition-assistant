// src/api/adminService.js
import api from './axiosInstance';

export const getStats = () =>
  api.get('/admin/stats');

export const getAllUsers = ({ role, page = 1, limit = 20 } = {}) => {
  const params = new URLSearchParams({ page, limit });
  if (role) params.append('role', role);
  return api.get(`/admin/users?${params}`);
};

export const toggleApproval = (userId) =>
  api.patch(`/admin/users/${userId}/approve`);

export const updateUserRole = (userId, role) =>
  api.patch(`/admin/users/${userId}/role`, { role });

export const deleteUser = (userId) =>
  api.delete(`/admin/users/${userId}`);
