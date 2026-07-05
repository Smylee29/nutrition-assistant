// src/api/mealPlanService.js
import api from './axiosInstance';

export const getMyMealPlans = () =>
  api.get('/mealplans/mine');

export const getMealPlansForClient = (clientId) =>
  api.get(`/mealplans/client/${clientId}`);

export const getMealPlanById = (id) =>
  api.get(`/mealplans/${id}`);

export const createMealPlan = (data) =>
  api.post('/mealplans', data);

export const updateMealPlan = (id, data) =>
  api.put(`/mealplans/${id}`, data);

export const deleteMealPlan = (id) =>
  api.delete(`/mealplans/${id}`);
