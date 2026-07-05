// src/api/authService.js
import api from './axiosInstance';

export const registerUser = (name, email, password, role = 'user') =>
  api.post('/auth/register', { name, email, password, role });

export const loginUser = (email, password) =>
  api.post('/auth/login', { email, password });

export const getMe = () =>
  api.get('/auth/me');
