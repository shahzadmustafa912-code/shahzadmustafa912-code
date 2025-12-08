// src/services/api.js
import axios from 'axios';

const API = axios.create({
  baseURL: 'http://localhost:5000/api',
  timeout: 30000, // Increase timeout for file uploads
});

API.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

API.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export const authAPI = {
  login: (data) => API.post('/auth/login', data),
  register: (data) => API.post('/auth/register', data),
  getMe: () => API.get('/auth/me'),
};

export const chatAPI = {
  getChats: () => API.get('/chats'),
  createIndividualChat: (email) => API.post('/chats/individual', { participantEmail: email }),
  createGroupChat: (data) => API.post('/chats/group', data),
  getMessages: (chatId) => API.get(`/chats/${chatId}/messages`),
  sendMessage: (chatId, data) => API.post(`/chats/${chatId}/messages`, data),
};

export const uploadAPI = {
  // Upload image using FormData
  uploadImage: (file) => {
    const formData = new FormData();
    formData.append('image', file);
    
    return API.post('/upload-image', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
  },
  
  // Delete image
  deleteImage: (publicId) => API.delete('/delete-image', { data: { publicId } }),
  
  // Test Cloudinary connection
  testCloudinary: () => API.get('/test-cloudinary'),
};

export default API;