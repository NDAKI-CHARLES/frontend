
import apiClient from './apiClient';




export const authService = {
  // 1. Register Admin
  registerAdmin: async (adminData) => {
    const response = await apiClient.post('/auth/register/admin', adminData);
    return response.data;
  },

  // 2. Register Parent
  registerParent: async (parentData) => {
    const response = await apiClient.post('/auth/register/parent', parentData);
    return response.data;
  },

  // Login (Standard helper endpoint)
  login: async (credentials) => {
    const response = await apiClient.post('/auth/login', credentials);
    return response.data; 
  },

  // Logout utility
  logout: () => {
    localStorage.removeItem('feemaster_token');
    localStorage.removeItem('feemaster_user');
  }
};