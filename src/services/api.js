import axios from 'axios'

// Configuración base de la API
const API_URL = import.meta.env.VITE_API_URL || 'https://vendelocal.craneosoluciones.net/api'

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json'
  }
})

// Interceptor para agregar token en todas las peticiones
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('auth_token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

// Interceptor para manejar errores
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('auth_token')
      localStorage.removeItem('user')
      // NO hacer redirect acá, dejar que el router lo maneje
    }
    return Promise.reject(error)
  }
)

// ============================================
// AUTENTICACIÓN
// ============================================

export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  loginWithGoogle: (data) => api.post('/auth/login/google', data),
  loginWithFacebook: (data) => api.post('/auth/login/facebook', data),
  logout: () => api.post('/auth/logout'),
  getUser: () => api.get('/user')
}

// ============================================
// TIENDA - Setup
// ============================================

export const storeSetupAPI = {
  create: (data) => api.post('/store/create', data),
  uploadPhoto: (formData) => api.post('/store/upload-photo', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
  updateInfo: (data) => api.put('/store/update-info', data),
  addProduct: (formData) => api.post('/store/products', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
  setFeaturedOffers: (data) => api.post('/store/featured-offers', data),
  getMyStore: () => api.get('/store/my-store')
}

// ============================================
// TIENDA - Operación
// ============================================

export const storeAPI = {
  toggleMode: (mode) => api.put('/store/toggle-mode', { mode }),
  updateLocation: (lat, lng) => api.put('/store/update-location', { lat, lng }),
  getNearby: (lat, lng, radius = 10) => 
    api.get(`/stores/nearby?lat=${lat}&lng=${lng}&radius=${radius}`),
  getByCategory: (category, lat, lng) =>
    api.get(`/stores/by-category?category=${category}&lat=${lat}&lng=${lng}`),
  getById: (id) => api.get(`/stores/${id}`)
}

// ============================================
// MENSAJES Y NOTIFICACIONES
// ============================================

export const messageAPI = {
  getUnread: () => api.get('/messages/unread'),
  markAsRead: (id) => api.put(`/messages/${id}/read`),
  markAllAsRead: () => api.put('/messages/read-all'),
  alertVendor: (storeId) => api.post('/messages/alert-vendor', { store_id: storeId }),
  getHistory: (page = 1, perPage = 20) => 
    api.get(`/messages/history?page=${page}&per_page=${perPage}`),
  sendMessage: (data) => api.post('/messages/send', data),
  delete: (id) => api.delete(`/messages/${id}`),
  getStats: () => api.get('/messages/stats')
}

// ============================================
// FUNCIONES AUXILIARES
// ============================================

export const setAuthToken = (token) => {
  if (!token) return;
  localStorage.setItem('auth_token', token);
  api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
};

 

export const removeAuthToken = () => {
  delete api.defaults.headers.common['Authorization'];
  localStorage.removeItem('auth_token');
  localStorage.removeItem('user');
};
 
export default api

// Al final del archivo:
export const getMyStoreRating = (storeId) => api.get(`/stores/${storeId}/ratings/my`);
export const upsertStoreRating = (storeId, payload) => api.post(`/stores/${storeId}/ratings`, payload);
export const deleteStoreRating = (storeId) => api.delete(`/stores/${storeId}/ratings`);
export const getAuthToken = () => localStorage.getItem('auth_token');
export const isAuthenticated = () => !!getAuthToken();