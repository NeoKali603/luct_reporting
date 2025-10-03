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

// ✅ ADD THIS: Event helper functions for dashboard refresh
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

    // Detailed error handling (your existing code remains the same)
    if (error.response) {
      const status = error.response.status;
      const data = error.response.data;
      
      // ... rest of your existing error handling code
      if (status === 400) {
        // ... your existing 400 handling
      } else if (status === 401) {
        // ... your existing 401 handling
      } else if (status === 403) {
        // ... your existing 403 handling
      }
      // ... etc (all your existing error handling remains)
    }
    
    return Promise.reject(error);
  }
);

// ✅ ADD THESE: Enhanced API functions with auto-refresh
export const createReportWithRefresh = async (reportData) => {
  const response = await api.post('/reports', reportData);
  triggerDashboardRefresh();
  return response;
};

export const updateReportWithRefresh = async (id, reportData) => {
  const response = await api.put(`/reports/${id}`, reportData);
  triggerLectureUpdate();
  return response;
};

export const deleteReportWithRefresh = async (id) => {
  const response = await api.delete(`/reports/${id}`);
  triggerDashboardRefresh();
  return response;
};

// Your existing API functions remain unchanged
export const registerUser = (userData) => {
  console.log('👤 Register User Data:', userData);
  return api.post('/auth/register', userData);
};

export const loginUser = (credentials) => {
  console.log('🔐 Login Credentials:', { 
    username: credentials.username, 
    password: '***'
  });
  return api.post('/auth/login', credentials);
};

export const getProfile = () => api.get('/auth/profile');
export const fetchReports = () => api.get('/reports');
export const fetchLecturerReports = (lecturerId) => api.get(`/reports/lecturer/${lecturerId}`);
export const fetchReportById = (id) => api.get(`/reports/${id}`);
export const createReport = (reportData) => api.post('/reports', reportData);
export const updateReport = (id, reportData) => api.put(`/reports/${id}`, reportData);
export const deleteReport = (id) => api.delete(`/reports/${id}`);
export const fetchClasses = () => api.get('/classes');
export const fetchLecturerClasses = (lecturerId) => api.get(`/classes/lecturer/${lecturerId}`);
export const fetchClassById = (id) => api.get(`/classes/${id}`);
export const createClass = (classData) => api.post('/classes', classData);
export const updateClass = (id, classData) => api.put(`/classes/${id}`, classData);
export const deleteClass = (id) => api.delete(`/classes/${id}`);
export const fetchUsers = () => api.get('/users');
export const fetchUserById = (id) => api.get(`/users/${id}`);
export const updateUser = (id, userData) => api.put(`/users/${id}`, userData);

// Your existing dashboard function
export const fetchDashboardData = (userId, role) => {
  console.log('📊 Fetching Dashboard Data:', { userId, role });
  
  const requests = [];
  
  if (role === 'lecturer') {
    requests.push(fetchLecturerReports(userId));
    requests.push(fetchLecturerClasses(userId));
  } else {
    requests.push(fetchReports());
    requests.push(fetchClasses());
  }
  
  return Promise.all(requests);
};

export default api;