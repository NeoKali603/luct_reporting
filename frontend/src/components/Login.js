import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import api from '../utils/api';
import './Login.css';

const Login = ({ onLogin }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    role: 'lecturer',
    name: '',
    faculty_name: 'Faculty of Computing'
  });
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (isLogin) {
        // Login - send username and password
        console.log('Login attempt with:', {
          username: formData.username,
          password: formData.password
        });

        const response = await api.post('/auth/login', {
          username: formData.username,
          password: formData.password
        });
        
        if (response.data.success) {
          const { token, user } = response.data.data;
          localStorage.setItem('token', token);
          localStorage.setItem('user', JSON.stringify(user));
          
          if (onLogin) {
            onLogin(token, user);
          }
          
          toast.success('Login successful!');
          navigate('/');
        } else {
          toast.error(response.data.message || 'Login failed');
        }
      } else {
        // Register - send all required fields with proper validation
        const registerData = {
          username: formData.username.trim(),
          email: formData.email.trim().toLowerCase(),
          password: formData.password,
          role: formData.role,
          name: formData.name.trim(),
          faculty_name: formData.faculty_name
        };

        console.log('Registration attempt with data:', registerData);

        // Client-side validation
        const validationErrors = validateRegistrationData(registerData);
        if (validationErrors.length > 0) {
          validationErrors.forEach(error => toast.error(error));
          setLoading(false);
          return;
        }

        const response = await api.post('/auth/register', registerData);
        
        if (response.data.success) {
          toast.success('Registration successful! Please login.');
          setIsLogin(true);
          // Clear form but keep username for login
          setFormData({
            username: formData.username,
            email: '',
            password: '',
            role: 'lecturer',
            name: '',
            faculty_name: 'Faculty of Computing'
          });
        } else {
          toast.error(response.data.message || 'Registration failed');
        }
      }
    } catch (error) {
      console.error('Auth error:', error);
      
      if (error.response) {
        // Server responded with error status
        console.log('=== SERVER ERROR DETAILS ===');
        console.log('Status:', error.response.status);
        console.log('Response data:', error.response.data);
        
        if (error.response.data?.errors && error.response.data.errors.length > 0) {
          // Handle validation errors from server
          error.response.data.errors.forEach(err => {
            const errorMsg = err.msg || err.message || JSON.stringify(err);
            console.log(`Validation error: ${errorMsg}`);
            toast.error(`Validation: ${errorMsg}`);
          });
        } else if (error.response.data?.message) {
          toast.error(error.response.data.message);
        } else {
          toast.error(`Server error: ${error.response.status}`);
        }
        
      } else if (error.request) {
        toast.error('Network error: Unable to connect to server.');
        console.error('No response received:', error.request);
      } else {
        toast.error('An unexpected error occurred. Please try again.');
        console.error('Error message:', error.message);
      }
    } finally {
      setLoading(false);
    }
  };

  // Client-side validation function
  const validateRegistrationData = (data) => {
    const errors = [];

    if (!data.username || data.username.length < 3) {
      errors.push('Username must be at least 3 characters long');
    }

    if (!data.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
      errors.push('Please enter a valid email address');
    }

    if (!data.password || data.password.length < 6) {
      errors.push('Password must be at least 6 characters long');
    }

    if (!data.name || data.name.length < 2) {
      errors.push('Full name must be at least 2 characters long');
    }

    if (!data.role) {
      errors.push('Please select a role');
    }

    if (!data.faculty_name) {
      errors.push('Please select a faculty');
    }

    return errors;
  };

  // Quick test login function
  const fillTestCredentials = (role) => {
    const testUsers = {
      student: { username: 'student1', password: 'password123' },
      lecturer: { username: 'lecturer1', password: 'password123' },
      program_leader: { username: 'programleader1', password: 'password123' },
      prl: { username: 'prl1', password: 'password123' }
    };
    
    setFormData(prev => ({
      ...prev,
      username: testUsers[role].username,
      password: testUsers[role].password,
      role: role
    }));
  };

  // Quick test registration function
  const fillTestRegistration = (role) => {
    const timestamp = Date.now();
    const testData = {
      student: { 
        username: `student${timestamp}`,
        email: `student${timestamp}@luct.com`,
        name: `Test Student ${timestamp}`,
        faculty_name: 'Faculty of Computing'
      },
      lecturer: { 
        username: `lecturer${timestamp}`,
        email: `lecturer${timestamp}@luct.com`,
        name: `Test Lecturer ${timestamp}`,
        faculty_name: 'Faculty of Computing'
      },
      program_leader: { 
        username: `programleader${timestamp}`,
        email: `programleader${timestamp}@luct.com`,
        name: `Test Program Leader ${timestamp}`,
        faculty_name: 'Faculty of Computing'
      },
      prl: { 
        username: `prl${timestamp}`,
        email: `prl${timestamp}@luct.com`,
        name: `Test PRL ${timestamp}`,
        faculty_name: 'Faculty of Computing'
      }
    };
    
    setFormData(prev => ({
      ...prev,
      ...testData[role],
      password: 'password123',
      role: role
    }));
  };

  // Test with minimal data to identify backend requirements
  const testMinimalRegistration = async () => {
    const minimalData = {
      username: `test${Date.now()}`,
      email: `test${Date.now()}@test.com`,
      password: 'password123',
      name: 'Test User',
      role: 'student',
      faculty_name: 'Faculty of Computing'
    };

    console.log('Testing minimal registration:', minimalData);

    try {
      const response = await api.post('/auth/register', minimalData);
      console.log('✅ Minimal test SUCCESS:', response.data);
      toast.success('Minimal test registration successful!');
    } catch (error) {
      console.log('❌ Minimal test FAILED:');
      console.log('Error response:', error.response?.data);
      if (error.response?.data?.errors) {
        error.response.data.errors.forEach(err => {
          console.log(`Field: ${err.path}, Error: ${err.msg}, Value: ${err.value}`);
          toast.error(`${err.path}: ${err.msg}`);
        });
      }
    }
  };

  return (
    <div className="login-container">
      <div className="login-card">
        <h1 className="login-title">LUCT Reporting System</h1>
        <p className="login-subtitle">
          {isLogin ? 'Sign in to your account' : 'Create a new account'}
        </p>

        {/* Add test button for debugging */}
        {!isLogin && (
          <button 
            type="button" 
            onClick={testMinimalRegistration}
            className="test-btn debug"
            style={{marginBottom: '15px'}}
          >
            Test Minimal Registration
          </button>
        )}

        <form onSubmit={handleSubmit} className="login-form">
          <div className="form-group">
            <label htmlFor="username" className="form-label">
              {isLogin ? 'Username or Email' : 'Username'}
            </label>
            <input
              type="text"
              id="username"
              name="username"
              className="form-input"
              value={formData.username}
              onChange={handleChange}
              required
              disabled={loading}
              placeholder={isLogin ? 'Enter your username or email' : 'Choose a username (min 3 chars)'}
              minLength="3"
            />
          </div>

          {!isLogin && (
            <>
              <div className="form-group">
                <label htmlFor="email" className="form-label">Email Address</label>
                <input
                  type="email"
                  id="email"
                  name="email"
                  className="form-input"
                  value={formData.email}
                  onChange={handleChange}
                  required
                  disabled={loading}
                  placeholder="Enter your email address"
                />
              </div>

              <div className="form-group">
                <label htmlFor="name" className="form-label">Full Name</label>
                <input
                  type="text"
                  id="name"
                  name="name"
                  className="form-input"
                  value={formData.name}
                  onChange={handleChange}
                  required
                  disabled={loading}
                  placeholder="Enter your full name"
                  minLength="2"
                />
              </div>

              <div className="form-group">
                <label htmlFor="role" className="form-label">Role</label>
                <select
                  id="role"
                  name="role"
                  className="form-select"
                  value={formData.role}
                  onChange={handleChange}
                  required
                  disabled={loading}
                >
                  <option value="student">Student</option>
                  <option value="lecturer">Lecturer</option>
                  <option value="program_leader">Program Leader</option>
                  <option value="prl">PRL</option>
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="faculty_name" className="form-label">Faculty Name</label>
                <select
                  id="faculty_name"
                  name="faculty_name"
                  className="form-select"
                  value={formData.faculty_name}
                  onChange={handleChange}
                  required
                  disabled={loading}
                >
                  <option value="Faculty of Computing">Faculty of Computing</option>
                  <option value="Faculty of Business">Faculty of Business</option>
                  <option value="Faculty of Design">Faculty of Design</option>
                  <option value="Faculty of Multimedia">Faculty of Multimedia</option>
                </select>
              </div>
            </>
          )}

          <div className="form-group">
            <label htmlFor="password" className="form-label">Password</label>
            <input
              type="password"
              id="password"
              name="password"
              className="form-input"
              value={formData.password}
              onChange={handleChange}
              required
              disabled={loading}
              placeholder="Enter your password"
              minLength="6"
            />
            {!isLogin && (
              <small className="form-help">Password must be at least 6 characters long</small>
            )}
          </div>

          <button 
            type="submit" 
            className={`btn btn-primary login-btn ${loading ? 'loading' : ''}`} 
            disabled={loading}
          >
            {loading ? (
              <>
                <span className="spinner"></span>
                {isLogin ? 'Signing In...' : 'Registering...'}
              </>
            ) : (
              isLogin ? 'Sign In' : 'Register'
            )}
          </button>
        </form>

        {/* Quick test buttons */}
        <div className="test-buttons">
          <p className="test-text">
            {isLogin ? 'Quick test login:' : 'Quick test registration:'}
          </p>
          <div className="test-buttons-grid">
            {isLogin ? (
              <>
                <button 
                  type="button" 
                  className="test-btn student"
                  onClick={() => fillTestCredentials('student')}
                  disabled={loading}
                >
                  Student
                </button>
                <button 
                  type="button" 
                  className="test-btn lecturer"
                  onClick={() => fillTestCredentials('lecturer')}
                  disabled={loading}
                >
                  Lecturer
                </button>
                <button 
                  type="button" 
                  className="test-btn program-leader"
                  onClick={() => fillTestCredentials('program_leader')}
                  disabled={loading}
                >
                  Program Leader
                </button>
                <button 
                  type="button" 
                  className="test-btn prl"
                  onClick={() => fillTestCredentials('prl')}
                  disabled={loading}
                >
                  PRL
                </button>
              </>
            ) : (
              <>
                <button 
                  type="button" 
                  className="test-btn student"
                  onClick={() => fillTestRegistration('student')}
                  disabled={loading}
                >
                  Test Student
                </button>
                <button 
                  type="button" 
                  className="test-btn lecturer"
                  onClick={() => fillTestRegistration('lecturer')}
                  disabled={loading}
                >
                  Test Lecturer
                </button>
                <button 
                  type="button" 
                  className="test-btn program-leader"
                  onClick={() => fillTestRegistration('program_leader')}
                  disabled={loading}
                >
                  Test Program Leader
                </button>
                <button 
                  type="button" 
                  className="test-btn prl"
                  onClick={() => fillTestRegistration('prl')}
                  disabled={loading}
                >
                  Test PRL
                </button>
              </>
            )}
          </div>
        </div>

        <p className="toggle-text">
          {isLogin ? "Don't have an account? " : "Already have an account? "}
          <button 
            type="button" 
            className="toggle-btn"
            onClick={() => {
              setIsLogin(!isLogin);
              setFormData({
                username: '',
                email: '',
                password: '',
                role: 'lecturer',
                name: '',
                faculty_name: 'Faculty of Computing'
              });
            }}
            disabled={loading}
          >
            {isLogin ? 'Register' : 'Login'}
          </button>
        </p>
      </div>
    </div>
  );
};

export default Login;