import axios from 'axios';
import { toast } from 'react-toastify';

// Robust API base URL configuration with proper Vite environment variable handling
const getApiBaseUrl = () => {
  // Primary: Vite environment variables (for client-side)
  if (typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.VITE_API_BASE_URL) {
    return import.meta.env.VITE_API_BASE_URL;
  }
  
  // Secondary: Direct Vite env access (most common case)
  if (import.meta.env?.VITE_API_BASE_URL) {
    return import.meta.env.VITE_API_BASE_URL;
  }
  
  // Fallback: Hostname-based detection
  if (typeof window !== 'undefined') {
    const hostname = window.location.hostname;
    
    // Production environment (Vercel deployment)
    if (hostname.includes('vercel.app')) {
      return 'https://luct-reporting-7.onrender.com/api';
    }
    
    // Local development
    if (hostname === 'localhost' || hostname === '127.0.0.1') {
      return 'http://localhost:5000/api';
    }
  }
  
  // Final fallback - always safe
  return 'https://luct-reporting-7.onrender.com/api';
};

const API_BASE_URL = getApiBaseUrl();

console.log('🌐 API Configuration:', {
  baseURL: API_BASE_URL,
  hostname: typeof window !== 'undefined' ? window.location.hostname : 'server',
  hasViteEnv: !!(import.meta.env?.VITE_API_BASE_URL),
  environment: import.meta.env?.MODE || 'unknown'
});

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true, // ✅ For CORS credentials
  timeout: 45000, // Increased timeout for Render cold starts
});

// Request interceptor with enhanced logging
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    
    if (import.meta.env?.MODE === 'development') {
      console.log(`🚀 API ${config.method?.toUpperCase()} to:`, config.url);
    }
    
    return config;
  },
  (error) => {
    console.error('❌ Request Error:', error);
    return Promise.reject(error);
  }
);

// Response interceptor with better error handling
api.interceptors.response.use(
  (response) => {
    if (import.meta.env?.MODE === 'development') {
      console.log(`✅ ${response.config.method?.toUpperCase()} Success:`, response.status, response.config.url);
    }
    return response;
  },
  (error) => {
    const url = error.config?.url;
    const status = error.response?.status;
    
    console.error('❌ API Error:', {
      url,
      status,
      message: error.message,
      code: error.code
    });

    // Enhanced error handling for production
    if (!error.response) {
      // Network error or server down
      toast.error('Cannot connect to server. Please check your internet connection or try again later.');
    } else if (status === 401) {
      toast.error('Session expired. Please log in again.');
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.dispatchEvent(new CustomEvent('authChange'));
    } else if (status === 500) {
      toast.error('Server error. Our team has been notified. Please try again later.');
    } else if (status === 404) {
      // Don't show toast for 404 to avoid spamming
      console.log('Endpoint not found:', url);
    } else if (error.code === 'ECONNABORTED') {
      toast.error('Request timeout. The server is taking too long to respond.');
    }

    return Promise.reject(error);
  }
);

// Event helper functions
export const triggerDashboardRefresh = () => {
  if (import.meta.env?.MODE === 'development') {
    console.log('🔄 Triggering dashboard refresh...');
  }
  window.dispatchEvent(new CustomEvent('dashboardRefresh'));
};

export const triggerLectureUpdate = () => {
  if (import.meta.env?.MODE === 'development') {
    console.log('📝 Triggering lecture update...');
  }
  window.dispatchEvent(new CustomEvent('lectureDataUpdated'));
};

// Health check function
export const healthCheck = async () => {
  try {
    const response = await api.get('/health');
    return response.data;
  } catch (error) {
    console.error('Health check failed:', error.message);
    throw error;
  }
};

// ✅ ALL YOUR EXISTING API FUNCTIONS PRESERVED:

// Auth API functions
export const registerUser = async (userData) => {
  const response = await api.post('/auth/register', userData);
  return response.data;
};

export const loginUser = async (credentials) => {
  const response = await api.post('/auth/login', credentials);
  return response.data;
};

export const getProfile = async () => {
  const response = await api.get('/auth/profile');
  return response.data;
};

// Reports API functions
export const fetchReports = async () => {
  const response = await api.get('/reports');
  return response.data;
};

export const fetchLecturerReports = async (lecturerId) => {
  const response = await api.get(`/reports/lecturer/${lecturerId}`);
  return response.data;
};

export const fetchReportById = async (id) => {
  const response = await api.get(`/reports/${id}`);
  return response.data;
};

export const createReport = async (reportData) => {
  const response = await api.post('/reports', reportData);
  return response.data;
};

export const updateReport = async (id, reportData) => {
  const response = await api.put(`/reports/${id}`, reportData);
  return response.data;
};

export const deleteReport = async (id) => {
  const response = await api.delete(`/reports/${id}`);
  return response.data;
};

// ✅ FIXED: Enhanced API functions with auto-refresh
export const createReportWithRefresh = async (reportData) => {
  const response = await api.post('/reports', reportData);
  triggerDashboardRefresh();
  return response.data;
};

export const updateReportWithRefresh = async (id, reportData) => {
  const response = await api.put(`/reports/${id}`, reportData);
  triggerLectureUpdate();
  return response.data;
};

export const deleteReportWithRefresh = async (id) => {
  const response = await api.delete(`/reports/${id}`);
  triggerDashboardRefresh();
  return response.data;
};

// Classes API functions
export const fetchClasses = async () => {
  const response = await api.get('/classes');
  return response.data;
};

export const fetchLecturerClasses = async (lecturerId) => {
  const response = await api.get(`/classes/lecturer/${lecturerId}`);
  return response.data;
};

export const fetchClassById = async (id) => {
  const response = await api.get(`/classes/${id}`);
  return response.data;
};

export const createClass = async (classData) => {
  const response = await api.post('/classes', classData);
  return response.data;
};

export const updateClass = async (id, classData) => {
  const response = await api.put(`/classes/${id}`, classData);
  return response.data;
};

export const deleteClass = async (id) => {
  const response = await api.delete(`/classes/${id}`);
  return response.data;
};

// Users API functions
export const fetchUsers = async () => {
  const response = await api.get('/users');
  return response.data;
};

export const fetchUserById = async (id) => {
  const response = await api.get(`/users/${id}`);
  return response.data;
};

export const updateUser = async (id, userData) => {
  const response = await api.put(`/users/${id}`, userData);
  return response.data;
};

// Ratings API functions
export const fetchRatings = async () => {
  const response = await api.get('/ratings');
  return response.data;
};

export const fetchLecturerRatings = async (lecturerId) => {
  const response = await api.get(`/ratings/lecturer/${lecturerId}`);
  return response.data;
};

export const createRating = async (ratingData) => {
  const response = await api.post('/ratings', ratingData);
  return response.data;
};

export const updateRating = async (id, ratingData) => {
  const response = await api.put(`/ratings/${id}`, ratingData);
  return response.data;
};

export const deleteRating = async (id) => {
  const response = await api.delete(`/ratings/${id}`);
  return response.data;
};

// Dashboard API function
export const fetchDashboardData = async (userId, role) => {
  console.log('📊 Fetching Dashboard Data:', { userId, role });
  
  const requests = [];
  
  if (role === 'lecturer') {
    requests.push(fetchLecturerReports(userId));
    requests.push(fetchLecturerClasses(userId));
  } else {
    requests.push(fetchReports());
    requests.push(fetchClasses());
  }
  
  const results = await Promise.all(requests);
  
  // Extract data from responses
  return {
    reports: results[0]?.data || results[0] || [],
    classes: results[1]?.data || results[1] || []
  };
};

export default api;