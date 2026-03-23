import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_URL,
  withCredentials: true,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('accessToken');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const original = error.config;
    if (error.response?.status === 401 && error.response?.data?.code === 'TOKEN_EXPIRED' && !original._retry) {
      original._retry = true;
      try {
        const refreshToken = localStorage.getItem('refreshToken');
        const res = await axios.post(`${API_URL}/auth/refresh`, { refreshToken });
        localStorage.setItem('accessToken', res.data.accessToken);
        localStorage.setItem('refreshToken', res.data.refreshToken);
        original.headers.Authorization = `Bearer ${res.data.accessToken}`;
        return api(original);
      } catch {
        localStorage.clear();
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  logout: () => api.post('/auth/logout'),
  getMe: () => api.get('/auth/me'),
  verifyEmail: (token) => api.get(`/auth/verify/${token}`),
  forgotPassword: (email) => api.post('/auth/forgot-password', { email }),
  resetPassword: (token, password) => api.post(`/auth/reset-password/${token}`, { password }),
};

export const profileAPI = {
  getProfile: (userId) => api.get(`/profiles/${userId}`),
  updateProfile: (data) => api.put('/profiles/me', data),
  uploadAvatar: (formData) => api.post('/profiles/me/avatar', formData, { headers: { 'Content-Type': 'multipart/form-data' } }),
  rateUser: (userId, data) => api.post(`/profiles/${userId}/rate`, data),
  getUserListings: (userId) => api.get(`/profiles/${userId}/listings`),
};

export const listingAPI = {
  getListings: (params) => api.get('/listings', { params }),
  getListing: (id) => api.get(`/listings/${id}`),
  createListing: (data) => api.post('/listings', data),
  updateListing: (id, data) => api.put(`/listings/${id}`, data),
  deleteListing: (id) => api.delete(`/listings/${id}`),
};

export const requestAPI = {
  sendRequest: (listingId, message) => api.post(`/requests/listing/${listingId}`, { message }),
  getListingRequests: (listingId) => api.get(`/requests/listing/${listingId}`),
  respondToRequest: (requestId, status) => api.put(`/requests/${requestId}/respond`, { status }),
  getMyRequests: () => api.get('/requests/my'),
};

export const messageAPI = {
  getRooms: () => api.get('/messages/rooms'),
  getMessages: (roomId, params) => api.get(`/messages/rooms/${roomId}`, { params }),
  sendMessage: (roomId, content) => api.post(`/messages/rooms/${roomId}`, { content }),
  getRoomMembers: (roomId) => api.get(`/messages/rooms/${roomId}/members`),
};

export const notificationAPI = {
  getNotifications: (params) => api.get('/notifications', { params }),
  markRead: (id) => api.put(`/notifications/${id}/read`),
  markAllRead: () => api.put('/notifications/read-all'),
};

export const reportAPI = {
  createReport: (data) => api.post('/reports', data),
};

export const adminAPI = {
  getStats: () => api.get('/admin/stats'),
  getUsers: (params) => api.get('/admin/users', { params }),
  banUser: (userId, reason) => api.post(`/admin/users/${userId}/ban`, { reason }),
  unbanUser: (userId) => api.post(`/admin/users/${userId}/unban`),
  suspendUser: (userId, days) => api.post(`/admin/users/${userId}/suspend`, { days }),
  verifyUser: (userId) => api.post(`/admin/users/${userId}/verify`),
  getListings: (params) => api.get('/admin/listings', { params }),
  deleteListing: (id) => api.delete(`/admin/listings/${id}`),
  getReports: (params) => api.get('/admin/reports', { params }),
  resolveReport: (id, data) => api.put(`/admin/reports/${id}`, data),
};

export default api;
