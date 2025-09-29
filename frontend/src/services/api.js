import axios from 'axios';

const API_BASE_URL = 'http://localhost:8081/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token if available
api.interceptors.request.use(
  (config) => {
    const user = localStorage.getItem('user');
    if (user) {
      const userData = JSON.parse(user);
      // Add any auth headers if needed
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  login: (credentials) => api.post('/auth/login', credentials),
  signup: (userData) => api.post('/auth/signup', userData),
  signupDriver: (driverData) => api.post('/auth/signup/driver', driverData),
};

// User API
export const userAPI = {
  getAll: () => api.get('/users'),
  getById: (id) => api.get(`/users/${id}`),
  create: (userData) => api.post('/users', userData),
  update: (id, userData) => api.put(`/users/${id}`, userData),
  delete: (id) => api.delete(`/users/${id}`),
};

// Driver API
export const driverAPI = {
  getAll: () => api.get('/drivers'),
  getById: (id) => api.get(`/drivers/${id}`),
  getStats: (id) => api.get(`/drivers/${id}/stats`),
  create: (driverData) => api.post('/drivers', driverData),
  update: (id, driverData) => api.put(`/drivers/${id}`, driverData),
  updateAvailability: (id, isAvailable) => api.put(`/drivers/${id}/availability`, { isAvailable }),
  approve: (id) => api.put(`/drivers/${id}/approve`),
  block: (id) => api.put(`/drivers/${id}/block`),
  unblock: (id) => api.put(`/drivers/${id}/unblock`),
  getAvailable: () => api.get('/drivers/available'),
  getAvailableByBikeType: (bikeType) => api.get(`/drivers/available/${bikeType}`),
  getPending: () => api.get('/drivers/pending'),
  getPendingDocuments: () => api.get('/drivers/pending-documents'),
  approveDocuments: (id) => api.put(`/drivers/${id}/approve-documents`),
  rejectDocuments: (id, rejectionReason) => api.put(`/drivers/${id}/reject-documents`, { rejectionReason }),
};

// File Upload API
export const fileAPI = {
  upload: (file, type) => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('type', type);
    return api.post('/files/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
  },
  uploadBikePhoto: (file, driverId) => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('driverId', driverId);
    return api.post('/files/upload-bike-photo', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
  },
  download: (filename) => api.get(`/files/download/${filename}`, { responseType: 'blob' }),
};

// Ride API
export const rideAPI = {
  getAll: () => api.get('/rides'),
  getById: (id) => api.get(`/rides/${id}`),
  book: (rideData) => api.post('/rides/book', rideData),
  getByUserId: (userId) => api.get(`/rides/user/${userId}`),
  getByDriverId: (driverId) => api.get(`/rides/driver/${driverId}`),
  getAvailable: () => api.get('/rides/available'),
  getPending: (driverId) => api.get(`/rides/pending/${driverId}`),
  accept: (rideId, driverId) => api.put(`/rides/${rideId}/accept/${driverId}`),
  start: (rideId) => api.put(`/rides/${rideId}/start`),
  complete: (rideId) => api.put(`/rides/${rideId}/complete`),
  cancel: (rideId) => api.put(`/rides/${rideId}/cancel`),
};

// Admin API
export const adminAPI = {
  getAll: () => api.get('/admins'),
  getById: (id) => api.get(`/admins/${id}`),
  create: (adminData) => api.post('/admins', adminData),
  update: (id, adminData) => api.put(`/admins/${id}`, adminData),
  delete: (id) => api.delete(`/admins/${id}`),
  getAllDrivers: () => api.get('/admins/drivers'),
  approveDriverDocuments: (id) => api.put(`/admins/drivers/${id}/approve-documents`),
  rejectDriverDocuments: (id, rejectionReason) => api.put(`/admins/drivers/${id}/reject-documents`, { rejectionReason }),
  approveBikePhoto: (id) => api.put(`/drivers/${id}/approve-bike-photo`),
  rejectBikePhoto: (id, rejectionReason) => api.put(`/drivers/${id}/reject-bike-photo`, { rejectionReason }),
  getAllFeedbacks: () => api.get('/admins/feedbacks'),
};

// Feedback API
export const feedbackAPI = {
  submitFeedback: (feedbackData) => api.post('/feedback', feedbackData),
  getAllFeedbacks: () => api.get('/feedback'),
  getFeedbacksByUser: (userId) => api.get(`/feedback/user/${userId}`),
};

export default api;
