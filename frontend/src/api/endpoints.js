import apiClient from './apiClient'

// Auth APIs
export const authAPI = {
  login: (email, password) =>
    apiClient.post('/auth/login', { email, password }),
  signup: (data) =>
    apiClient.post('/auth/signup', data),
}

// Admin APIs
export const adminAPI = {
  getDashboard: () => apiClient.get('/admin/dashboard'),
  createUser: (userData) => apiClient.post('/admin/users', userData),
  getUsers: (params) => apiClient.get('/admin/users', { params }),
  getUserById: (userId) => apiClient.get(`/admin/users/${userId}`),
  createStore: (storeData) => apiClient.post('/admin/stores', storeData),
  getStores: (params) => apiClient.get('/admin/stores', { params }),
}

// User APIs
export const userAPI = {
  searchStores: (params) => apiClient.get('/user/stores', { params }),
  submitRating: (ratingData) =>
    apiClient.post('/user/ratings', ratingData),
  updatePassword: (currentPassword, newPassword) =>
    apiClient.put('/user/password', { currentPassword, newPassword }),
}

// Store Owner APIs
export const storeOwnerAPI = {
  getDashboard: (params) => apiClient.get('/store-owner/dashboard', { params }),
  getStores: () => apiClient.get('/store-owner/stores'),
  createStore: (storeData) => apiClient.post('/store-owner/stores', storeData),
  updatePassword: (currentPassword, newPassword) =>
    apiClient.put('/store-owner/password', { currentPassword, newPassword }),
}
