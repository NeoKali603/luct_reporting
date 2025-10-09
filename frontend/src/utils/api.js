import axios from 'axios';
import { toast } from 'react-toastify';

const API_BASE_URL = 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000, // 10 second timeout
});

// ✅ Event helper functions for dashboard refresh
export const triggerDashboardRefresh = () => {
  console.log('🔄 Triggering dashboard refresh...');
  window.dispatchEvent(new CustomEvent('dashboardRefresh'));
};

export const triggerLectureUpdate = () => {
  console.log('📝 Triggering lecture update notification...');
  window.dispatchEvent(new CustomEvent('lectureDataUpdated'));
};

// Enhanced Request interceptor with debugging
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    
    // Log all requests for debugging
    console.log(`🚀 API ${config.method?.toUpperCase()} Request:`, {
      url: config.url,
      data: config.data,
      headers: config.headers
    });
    
    return config;
  },
  (error) => {
    console.error('❌ Request Interceptor Error:', error);
    return Promise.reject(error);
  }
);

// Enhanced Response interceptor with detailed error handling
api.interceptors.response.use(
  (response) => {
    console.log(`✅ API ${response.config.method?.toUpperCase()} Response:`, {
      url: response.config.url,
      status: response.status,
      data: response.data
    });
    return response;
  },
  (error) => {
    console.error('❌ API Error Response:', {
      url: error.config?.url,
      method: error.config?.method,
      status: error.response?.status,
      data: error.response?.data,
      message: error.message
    });

    // Detailed error handling
    if (error.response) {
      const status = error.response.status;
      const data = error.response.data;
      
      if (status === 400) {
        toast.error(data?.message || 'Bad request. Please check your input.');
      } else if (status === 401) {
        toast.error('Session expired. Please log in again.');
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        window.dispatchEvent(new CustomEvent('authChange'));
      } else if (status === 403) {
        toast.error('You do not have permission to perform this action.');
      } else if (status === 404) {
        console.log('API endpoint not found:', error.config?.url);
        // Don't show toast for 404 to avoid spamming during development
      } else if (status === 500) {
        toast.error('Server error. Please try again later.');
      }
    } else if (error.code === 'ECONNABORTED') {
      toast.error('Request timeout. Please try again.');
    } else if (error.message === 'Network Error') {
      toast.error('Network error. Please check your connection.');
    }
    
    return Promise.reject(error);
  }
);

// ✅ FIXED: Enhanced API functions with auto-refresh - return response.data
export const createReportWithRefresh = async (reportData) => {
  const response = await api.post('/reports', reportData);
  triggerDashboardRefresh();
  return response.data; // ✅ Return data only, not full response
};

export const updateReportWithRefresh = async (id, reportData) => {
  const response = await api.put(`/reports/${id}`, reportData);
  triggerLectureUpdate();
  return response.data; // ✅ Return data only, not full response
};

export const deleteReportWithRefresh = async (id) => {
  const response = await api.delete(`/reports/${id}`);
  triggerDashboardRefresh();
  return response.data; // ✅ Return data only, not full response
};

// ✅ FIXED: All API functions now return response.data for consistency
export const registerUser = async (userData) => {
  console.log('👤 Register User Data:', userData);
  const response = await api.post('/auth/register', userData);
  return response.data;
};

export const loginUser = async (credentials) => {
  console.log('🔐 Login Credentials:', { 
    username: credentials.username, 
    password: '***'
  });
  const response = await api.post('/auth/login', credentials);
  return response.data;
};

export const getProfile = async () => {
  const response = await api.get('/auth/profile');
  return response.data;
};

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

// ✅ FIXED: Dashboard function to handle the new response structure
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

// ✅ ADDED: Health check function
export const healthCheck = async () => {
  try {
    const response = await api.get('/reports/health/check');
    return response.data;
  } catch (error) {
    console.log('Health check failed, server might be down');
    throw error;
  }
};

export default api;