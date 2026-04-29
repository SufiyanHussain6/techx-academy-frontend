import axios from 'axios';

const api = axios.create({
  baseURL: 'https://techx-academy-backend-production.up.railway.app/api',
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('txToken');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('txToken');
      localStorage.removeItem('txUser');
      window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

export default api;