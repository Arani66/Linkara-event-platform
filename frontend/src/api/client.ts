// src/api/client.ts
import axios, { AxiosError, InternalAxiosRequestConfig, AxiosResponse } from 'axios';

// Use relative URL to leverage Vite's proxy in development
// In production, VITE_API_URL should be set to the actual backend URL
const API_BASE_URL = import.meta.env.VITE_API_URL || '/api';

// Create axios instance
const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 30000, // 30 seconds
});

// Request interceptor - Add JWT token to every request
apiClient.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const token = localStorage.getItem('token');
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor - Handle errors globally and unwrap data
apiClient.interceptors.response.use(
  (response: AxiosResponse): any => {
    // ✅ Return response.data directly (unwrap)
    return response.data;
  },
  (error: AxiosError<any>) => {
    console.error('[API ERROR]', {
      status: error.response?.status,
      statusText: error.response?.statusText,
      message: error.message,
      data: error.response?.data,
      isNetworkError: !error.response
    });

    // Handle 401 Unauthorized - redirect to login
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/signin';
    }
    
    // Handle 403 Forbidden
    if (error.response?.status === 403) {
      console.error('Access forbidden:', error.response.data?.error);
    }
    
    // Handle 404 Not Found
    if (error.response?.status === 404) {
      console.error('Resource not found:', error.response.data?.error);
    }
    
    // Handle 500 Server Error
    if (error.response?.status === 500) {
      console.error('Server error:', error.response.data?.error);
    }
    
    // Create consistent error object for all error types
    const errorObj = {
      message: error.response?.data?.error || error.response?.data?.message || error.message || 'Network Error',
      status: error.response?.status,
      data: error.response?.data,
      isNetworkError: !error.response
    };

    console.error('[API REJECTION]', errorObj);
    
    // Return consistent error object
    return Promise.reject(errorObj);
  }
);

export { apiClient };
export default apiClient;