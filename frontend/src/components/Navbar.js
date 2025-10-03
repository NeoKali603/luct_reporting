import React from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import './Navbar.css';

const Navbar = ({ onLogout, isAuthenticated, user }) => {
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    // Call the logout function from props
    if (onLogout) {
      onLogout();
    }
    
    // Navigate to login page
    navigate('/login');
  };

  // Don't show navbar on login page
  if (location.pathname === '/login') {
    return null;
  }

  return (
    <nav className="navbar">
      <div className="nav-container">
        {/* Logo/Brand */}
        <div className="nav-brand">
          <Link to="/" className="brand-link">
            <h2>LUCT Reporting System</h2>
          </Link>
        </div>

        {/* Navigation Links - Only show when authenticated */}
        {isAuthenticated && (
          <div className="nav-links">
            <Link to="/" className="nav-link">Dashboard</Link>
            
            {/* Role-based navigation */}
            {user?.role === 'student' && (
              <>
                <Link to="/student/monitoring" className="nav-link">Monitoring</Link>
                <Link to="/student/rating" className="nav-link">Rating</Link>
              </>
            )}
            
            {user?.role === 'lecturer' && (
              <>
                <Link to="/lecturer/classes" className="nav-link">Classes</Link>
                <Link to="/lecturer/reports" className="nav-link">Reports</Link>
                <Link to="/lecturer/monitoring" className="nav-link">Monitoring</Link>
                <Link to="/lecturer/rating" className="nav-link">Rating</Link>
              </>
            )}
            
            {user?.role === 'program_leader' && (
              <>
                <Link to="/pl/courses" className="nav-link">Courses</Link>
                <Link to="/pl/reports" className="nav-link">Reports</Link>
                <Link to="/pl/monitoring" className="nav-link">Monitoring</Link>
                <Link to="/pl/classes" className="nav-link">Classes</Link>
                <Link to="/pl/lectures" className="nav-link">Lectures</Link>
                <Link to="/pl/rating" className="nav-link">Rating</Link>
              </>
            )}
            
            {user?.role === 'prl' && (
              <>
                <Link to="/prl/courses" className="nav-link">Courses</Link>
                <Link to="/prl/reports" className="nav-link">Reports</Link>
                <Link to="/pl/monitoring" className="nav-link">Monitoring</Link>
                <Link to="/prl/classes" className="nav-link">Classes</Link>
                <Link to="/prl/rating" className="nav-link">Rating</Link>
              </>
            )}
          </div>
        )}

        {/* User Info and Logout - Only show when authenticated */}
        {isAuthenticated && user && (
          <div className="nav-user">
            <span className="user-info">
              Welcome, <strong>{user.name || user.username}</strong> ({user.role})
            </span>
            <button 
              onClick={handleLogout}
              className="logout-btn"
            >
              Logout
            </button>
          </div>
        )}

        {/* Login link - Only show when NOT authenticated */}
        {!isAuthenticated && location.pathname !== '/login' && (
          <div className="nav-auth">
            <Link to="/login" className="login-btn">
              Login
            </Link>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;