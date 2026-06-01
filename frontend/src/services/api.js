import axios from 'axios';
import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Constants from 'expo-constants';

function getApiBaseUrl() {
  const port = 5001;
  // Expo Go on a phone: Metro's host is your computer's LAN IP
  const debuggerHost = Constants.expoConfig?.hostUri?.split(':')[0];
  if (debuggerHost && debuggerHost !== 'localhost') {
    return `http://${debuggerHost}:${port}/api`;
  }
  if (Platform.OS === 'android') {
    return `http://10.0.2.2:${port}/api`; // Android emulator
  }
  return `http://localhost:${port}/api`; // iOS simulator & web browser
}

const BASE_URL = getApiBaseUrl();

const api = axios.create({ baseURL: BASE_URL });

// Attach token to every request
api.interceptors.request.use(async (config) => {
  const token = await AsyncStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  getMe: () => api.get('/auth/me'),
};

export const articlesAPI = {
  getAll: (page = 1) => api.get(`/articles?page=${page}`),
  getFollowing: () => api.get('/articles/following'),
  getTrending: () => api.get('/articles/trending'),
  search: (q) => api.get(`/articles/search?q=${q}`),
  getById: (id) => api.get(`/articles/${id}`),
  create: (data) => api.post('/articles', data),
  clap: (id) => api.post(`/articles/${id}/clap`),
};

export const usersAPI = {
  getProfile: (id) => api.get(`/users/${id}`),
  getArticles: (id) => api.get(`/users/${id}/articles`),
  follow: (id) => api.post(`/users/${id}/follow`),
  updateProfile: (data) => api.put('/users/me/update', data),
};

export const libraryAPI = {
  getLists: () => api.get('/library'),
  createList: (data) => api.post('/library', data),
  addToList: (listId, articleId) => api.post(`/library/${listId}/add`, { articleId }),
  removeFromList: (listId, articleId) => api.delete(`/library/${listId}/remove/${articleId}`),
  deleteList: (listId) => api.delete(`/library/${listId}`),
};

export default api;
