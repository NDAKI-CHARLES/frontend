import axios from 'axios';

const apiClient = axios.create({
  baseURL: 'http://localhost:8000/api/',
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
});

// Request interceptor: automatically inject the Bearer token if it exists
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('feemaster_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor: global error handler (optional but helpful)
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      // Token might be expired or invalid; clear storage
      localStorage.removeItem('feemaster_token');
      localStorage.removeItem('feemaster_user');
      // Optional: window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export default apiClient;