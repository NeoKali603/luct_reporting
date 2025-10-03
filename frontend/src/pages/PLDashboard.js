import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../utils/api';

const PLDashboard = () => {
  const [stats, setStats] = useState({
    totalCourses: 0,
    totalLecturers: 0,
    totalStudents: 0,
    pendingReports: 0
  });
  const [recentActivity, setRecentActivity] = useState([]);

  const getUserData = () => {
    try {
      const user = localStorage.getItem('user');
      return user ? JSON.parse(user) : {};
    } catch (error) {
      console.error('Error parsing user data:', error);
      return {};
    }
  };

  const user = getUserData();

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      // Mock data
      setStats({
        totalCourses: 15,
        totalLecturers: 8,
        totalStudents: 450,
        pendingReports: 5
      });

      const mockActivity = [
        { id: 1, type: 'Report', description: 'New report from Dr. Smith', date: '2024-01-15', status: 'Pending' },
        { id: 2, type: 'Course', description: 'New course assigned', date: '2024-01-14', status: 'Completed' },
        { id: 3, type: 'Lecturer', description: 'Lecturer assignment updated', date: '2024-01-13', status: 'Completed' },
      ];
      setRecentActivity(mockActivity);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    }
  };

  return (
    <div className="dashboard-container">
      <div className="dashboard-header">
        <h1 className="dashboard-title">Program Leader Dashboard</h1>
        <p className="dashboard-subtitle">
          Welcome, {user.username || 'Program Leader'}! Manage your program's courses, lecturers, and reports.
        </p>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-number">{stats.totalCourses}</div>
          <div className="stat-label">Total Courses</div>
        </div>
        <div className="stat-card">
          <div className="stat-number">{stats.totalLecturers}</div>
          <div className="stat-label">Lecturers</div>
        </div>
        <div className="stat-card">
          <div className="stat-number">{stats.totalStudents}</div>
          <div className="stat-label">Students</div>
        </div>
        <div className="stat-card">
          <div className="stat-number">{stats.pendingReports}</div>
          <div className="stat-label">Pending Reports</div>
        </div>
      </div>

      <div className="features-grid">
        <Link to="/pl/courses" className="feature-card-link">
          <div className="feature-card">
            <div className="feature-icon">📚</div>
            <h3 className="feature-title">Courses</h3>
            <p className="feature-description">
              Add and assign lecture modules to courses in your program
            </p>
          </div>
        </Link>

        <Link to="/pl/reports" className="feature-card-link">
          <div className="feature-card">
            <div className="feature-icon">📊</div>
            <h3 className="feature-title">Reports</h3>
            <p className="feature-description">
              View reports from PRLs and monitor program performance
            </p>
          </div>
        </Link>

        <Link to="/pl/monitoring" className="feature-card-link">
          <div className="feature-card">
            <div className="feature-icon">👁️</div>
            <h3 className="feature-title">Monitoring</h3>
            <p className="feature-description">
              Monitor overall program performance and attendance
            </p>
          </div>
        </Link>

        <Link to="/pl/classes" className="feature-card-link">
          <div className="feature-card">
            <div className="feature-icon">🏫</div>
            <h3 className="feature-title">Classes</h3>
            <p className="feature-description">
              Manage all classes and scheduling within your program
            </p>
          </div>
        </Link>

        <Link to="/pl/lectures" className="feature-card-link">
          <div className="feature-card">
            <div className="feature-icon">👨‍🏫</div>
            <h3 className="feature-title">Lectures</h3>
            <p className="feature-description">
              Manage lecturer assignments and teaching schedules
            </p>
          </div>
        </Link>

        <Link to="/pl/rating" className="feature-card-link">
          <div className="feature-card">
            <div className="feature-icon">⭐</div>
            <h3 className="feature-title">Rating</h3>
            <p className="feature-description">
              View program-wide ratings and performance metrics
            </p>
          </div>
        </Link>
      </div>

      {recentActivity.length > 0 && (
        <div style={{ marginTop: '3rem' }}>
          <div className="section-header">
            <h2 style={{ color: '#1e3a8a' }}>Recent Activity</h2>
          </div>
          <div className="table-container">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Type</th>
                  <th>Description</th>
                  <th>Date</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {recentActivity.map(activity => (
                  <tr key={activity.id}>
                    <td>{activity.type}</td>
                    <td>{activity.description}</td>
                    <td>{new Date(activity.date).toLocaleDateString()}</td>
                    <td>
                      <span className={`status ${activity.status === 'Completed' ? 'present' : 'absent'}`}>
                        {activity.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default PLDashboard;