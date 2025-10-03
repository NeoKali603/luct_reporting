// utils/debugHelper.js
export const debugAPI = {
  logRequest(method, url, data) {
    console.group(`🚀 ${method.toUpperCase()} Request to ${url}`);
    console.log('Request Data:', data);
    console.log('Timestamp:', new Date().toISOString());
    console.groupEnd();
  },

  logResponse(method, url, response) {
    console.group(`✅ ${method.toUpperCase()} Response from ${url}`);
    console.log('Response Status:', response.status);
    console.log('Response Data:', response.data);
    console.groupEnd();
  },

  logError(method, url, error) {
    console.group(`❌ ${method.toUpperCase()} Error from ${url}`);
    console.log('Error:', error);
    console.log('Error Response:', error.response);
    console.log('Error Data:', error.response?.data);
    console.log('Error Status:', error.response?.status);
    console.groupEnd();
  },

  checkUserSession() {
    const user = localStorage.getItem('user');
    const token = localStorage.getItem('token');
    
    console.group('🔐 User Session Check');
    console.log('User:', user ? JSON.parse(user) : 'No user found');
    console.log('Token Present:', !!token);
    console.log('Token Length:', token?.length);
    console.groupEnd();
    
    return { user: user ? JSON.parse(user) : null, hasToken: !!token };
  }
};