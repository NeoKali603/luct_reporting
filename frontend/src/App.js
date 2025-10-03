import React, { useState, useEffect, useCallback } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

// Components
import Navbar from './components/Navbar';
import Login from './components/Login';

// Pages
import StudentDashboard from './pages/StudentDashboard';
import LecturerDashboard from './pages/LecturerDashboard';
import PLDashboard from './pages/PLDashboard';
import PRLDashboard from './pages/PRLDashboard';

// Student Pages
import StudentMonitoring from './pages/student/StudentMonitoring';
import StudentRating from './pages/student/StudentRating';

// Lecturer Pages
import LecturerClasses from './pages/lecturer/LecturerClasses';
import LecturerReports from './pages/lecturer/LecturerReports';
import LecturerMonitoring from './pages/lecturer/LecturerMonitoring';
import LecturerRating from './pages/lecturer/LecturerRating';

// PRL Pages
import PRLCourses from './pages/prl/PRLCourses';
import PRLReports from './pages/prl/PRLReports';
import PRLMonitoring from './pages/prl/PRLMonitoring';
import PRLRating from './pages/prl/PRLRating';
import PRLClasses from './pages/prl/PRLClasses';

// PL Pages
import PLCourses from './pages/pl/PLCourses';
import PLReports from './pages/pl/PLReports';
import PLMonitoring from './pages/pl/PLMonitoring';
import PLClasses from './pages/pl/PLClasses';
import PLLectures from './pages/pl/PLLectures';
import PLRating from './pages/pl/PLRating';

// Styles
import './App.css';

function App() {
  const [authState, setAuthState] = useState({
    isAuthenticated: false,
    user: null,
    loading: true
  });

  // Initialize auth state once on component mount
  useEffect(() => {
    const initializeAuth = () => {
      try {
        const token = localStorage.getItem('token');
        const userData = localStorage.getItem('user');
        
        if (token && userData && userData !== 'undefined' && userData !== 'null') {
          const parsedUser = JSON.parse(userData);
          setAuthState({
            isAuthenticated: true,
            user: parsedUser,
            loading: false
          });
        } else {
          setAuthState({
            isAuthenticated: false,
            user: null,
            loading: false
          });
        }
      } catch (error) {
        console.error('Error initializing auth:', error);
        setAuthState({
          isAuthenticated: false,
          user: null,
          loading: false
        });
      }
    };

    initializeAuth();
  }, []); // Empty dependency array - runs only once on mount

  const getUserRole = useCallback(() => {
    return authState.user?.role || null;
  }, [authState.user]);

  const ProtectedRoute = ({ children, allowedRoles }) => {
    // Show loading state while checking authentication
    if (authState.loading) {
      return <div className="loading">Loading...</div>;
    }

    // Redirect to login if not authenticated
    if (!authState.isAuthenticated) {
      return <Navigate to="/login" replace />;
    }

    // Check role-based access
    const userRole = getUserRole();
    if (allowedRoles && !allowedRoles.includes(userRole)) {
      // Redirect to appropriate dashboard based on role
      return <Navigate to="/" replace />;
    }

    return children;
  };

  const getDashboardForRole = useCallback(() => {
    if (authState.loading) {
      return <div className="loading">Loading...</div>;
    }

    if (!authState.isAuthenticated) {
      return <Navigate to="/login" replace />;
    }

    const userRole = getUserRole();
    switch (userRole) {
      case 'student': 
        return <StudentDashboard />;
      case 'lecturer': 
        return <LecturerDashboard />;
      case 'program_leader': 
        return <PLDashboard />;
      case 'prl': 
        return <PRLDashboard />;
      default: 
        // If user has no valid role, log them out
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        return <Navigate to="/login" replace />;
    }
  }, [authState.isAuthenticated, authState.loading, getUserRole]);

  // Handle login success
  const handleLogin = (token, userData) => {
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(userData));
    setAuthState({
      isAuthenticated: true,
      user: userData,
      loading: false
    });
  };

  // Handle logout
  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setAuthState({
      isAuthenticated: false,
      user: null,
      loading: false
    });
  };

  return (
    <Router future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <div className="App">
        <Navbar onLogout={handleLogout} isAuthenticated={authState.isAuthenticated} user={authState.user} />
        <main className="main-content">
          <Routes>
            {/* Public Routes */}
            <Route 
              path="/login" 
              element={
                !authState.isAuthenticated ? (
                  <Login onLogin={handleLogin} />
                ) : (
                  <Navigate to="/" replace />
                )
              } 
            />
            
            {/* Protected Routes - Main Dashboards */}
            <Route 
              path="/" 
              element={getDashboardForRole()}
            />
            
            <Route 
              path="/student" 
              element={
                <ProtectedRoute allowedRoles={['student']}>
                  <StudentDashboard />
                </ProtectedRoute>
              } 
            />
            
            <Route 
              path="/lecturer" 
              element={
                <ProtectedRoute allowedRoles={['lecturer']}>
                  <LecturerDashboard />
                </ProtectedRoute>
              } 
            />
            
            <Route 
              path="/program-leader" 
              element={
                <ProtectedRoute allowedRoles={['program_leader']}>
                  <PLDashboard />
                </ProtectedRoute>
              } 
            />
            
            <Route 
              path="/prl" 
              element={
                <ProtectedRoute allowedRoles={['prl']}>
                  <PRLDashboard />
                </ProtectedRoute>
              } 
            />
            
            {/* Student Routes */}
            <Route 
              path="/student/monitoring" 
              element={
                <ProtectedRoute allowedRoles={['student']}>
                  <StudentMonitoring />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/student/rating" 
              element={
                <ProtectedRoute allowedRoles={['student']}>
                  <StudentRating />
                </ProtectedRoute>
              } 
            />
            
            {/* Lecturer Routes */}
            <Route 
              path="/lecturer/classes" 
              element={
                <ProtectedRoute allowedRoles={['lecturer']}>
                  <LecturerClasses />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/lecturer/reports" 
              element={
                <ProtectedRoute allowedRoles={['lecturer']}>
                  <LecturerReports />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/lecturer/monitoring" 
              element={
                <ProtectedRoute allowedRoles={['lecturer']}>
                  <LecturerMonitoring />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/lecturer/rating" 
              element={
                <ProtectedRoute allowedRoles={['lecturer']}>
                  <LecturerRating />
                </ProtectedRoute>
              } 
            />
            
            {/* PRL Routes */}
            <Route 
              path="/prl/courses" 
              element={
                <ProtectedRoute allowedRoles={['prl']}>
                  <PRLCourses />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/prl/reports" 
              element={
                <ProtectedRoute allowedRoles={['prl']}>
                  <PRLReports />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/prl/monitoring" 
              element={
                <ProtectedRoute allowedRoles={['prl']}>
                  <PRLMonitoring />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/prl/rating" 
              element={
                <ProtectedRoute allowedRoles={['prl']}>
                  <PRLRating />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/prl/classes" 
              element={
                <ProtectedRoute allowedRoles={['prl']}>
                  <PRLClasses />
                </ProtectedRoute>
              } 
            />
            
            {/* PL Routes */}
            <Route 
              path="/pl/courses" 
              element={
                <ProtectedRoute allowedRoles={['program_leader']}>
                  <PLCourses />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/pl/reports" 
              element={
                <ProtectedRoute allowedRoles={['program_leader']}>
                  <PLReports />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/pl/monitoring" 
              element={
                <ProtectedRoute allowedRoles={['program_leader']}>
                  <PLMonitoring />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/pl/classes" 
              element={
                <ProtectedRoute allowedRoles={['program_leader']}>
                  <PLClasses />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/pl/lectures" 
              element={
                <ProtectedRoute allowedRoles={['program_leader']}>
                  <PLLectures />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/pl/rating" 
              element={
                <ProtectedRoute allowedRoles={['program_leader']}>
                  <PLRating />
                </ProtectedRoute>
              } 
            />
            
            {/* Catch all route */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>

        <Footer />
        <ToastContainer />
      </div>
    </Router>
  );
}

// Separate Footer component
const Footer = () => (
  <footer className="footer">
    <div className="footer-content">
      <h3>LUCT Reporting System</h3>
      <p>Lecturer Attendance Tracking & Reporting Platform</p>
      <p className="copyright">
        &copy; 2024 Limkokwing University of Creative Technology. All rights reserved.
      </p>
    </div>
  </footer>
);

export default App;