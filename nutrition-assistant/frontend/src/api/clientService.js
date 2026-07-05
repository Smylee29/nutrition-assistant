// src/api/clientService.js
import api from './axiosInstance';

export const getMyProfile = () =>
  api.get('/clients/profile');

export const upsertProfile = (data) =>
  api.post('/clients/profile', data);

export const getAllClients = () =>
  api.get('/clients');

export const getClientById = (id) =>
  api.get(`/clients/${id}`);

export const deleteClient = (id) =>
  api.delete(`/clients/${id}`);
