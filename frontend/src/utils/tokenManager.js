// utils/tokenManager.js
import { loginUser } from './api';
import { toast } from 'react-toastify';

class TokenManager {
  constructor() {
    this.isRefreshing = false;
    this.refreshSubscribers = [];
  }

  // Check if token exists and is valid
  checkToken() {
    const token = localStorage.getItem('token');
    const user = localStorage.getItem('user');
    
    console.log('🔐 Token Check:', {
      hasToken: !!token,
      tokenLength: token?.length,
      hasUser: !!user,
      user: user ? JSON.parse(user) : null
    });

    if (!token) {
      console.log('❌ No token found');
      return false;
    }

    // Check if token is expired
    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      const isExpired = payload.exp * 1000 < Date.now();
      
      console.log('📅 Token Expiry Check:', {
        issuedAt: new Date(payload.iat * 1000).toISOString(),
        expiresAt: new Date(payload.exp * 1000).toISOString(),
        isExpired: isExpired,
        currentTime: new Date().toISOString()
      });

      if (isExpired) {
        console.log('❌ Token expired');
        this.clearAuth();
        return false;
      }

      return true;
    } catch (error) {
      console.error('❌ Error parsing token:', error);
      this.clearAuth();
      return false;
    }
  }

  // Clear authentication data
  clearAuth() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    console.log('🧹 Auth data cleared');
  }

  // Refresh token by re-login
  async refreshToken() {
    if (this.isRefreshing) {
      return new Promise(resolve => {
        this.refreshSubscribers.push(resolve);
      });
    }

    this.isRefreshing = true;

    try {
      console.log('🔄 Attempting to refresh token...');
      
      // Get stored credentials (you might need to store these securely)
      const credentials = localStorage.getItem('loginCredentials');
      if (!credentials) {
        throw new Error('No stored credentials found');
      }

      const { username, password } = JSON.parse(credentials);
      const response = await loginUser({ username, password });
      
      const { token, user } = response.data;
      
      // Update token and user in localStorage
      localStorage.setItem('token', token);
      localStorage.setItem('user', JSON.stringify(user));
      
      console.log('✅ Token refreshed successfully');
      
      // Notify all waiting requests
      this.refreshSubscribers.forEach(callback => callback());
      this.refreshSubscribers = [];
      
      return true;
    } catch (error) {
      console.error('❌ Token refresh failed:', error);
      this.clearAuth();
      toast.error('Session expired. Please login again.');
      window.location.href = '/login';
      return false;
    } finally {
      this.isRefreshing = false;
    }
  }

  // Store login credentials for refresh (call this after successful login)
  storeCredentials(username, password) {
    const credentials = { username, password };
    localStorage.setItem('loginCredentials', JSON.stringify(credentials));
    console.log('💾 Login credentials stored');
  }

  // Remove stored credentials (call this on logout)
  removeCredentials() {
    localStorage.removeItem('loginCredentials');
    console.log('🧹 Login credentials removed');
  }
}

export default new TokenManager();