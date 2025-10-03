import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../utils/api';

const PRLDashboard = () => {
  const [stats, setStats] = useState({
    totalCourses: 0,
    totalLecturers: 0,
    totalReports: 0,
    avgAttendance: 0
  });
  const [recentReports, setRecentReports] = useState([]);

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
        totalCourses: 8,
        totalLecturers: 12,
        totalReports: 45,
        avgAttendance: 87.5
      });

      const mockReports = [
        { id: 1, lecturer: 'Dr. Smith', course: 'CS101', date: '2024-01-15', attendance: 92 },
        { id: 2, lecturer: 'Dr. Johnson', course: 'CS102', date: '2024-01-14', attendance: 85 },
        { id: 3, lecturer: 'Dr. Williams', course: 'CS103', date: '2024-01-13', attendance: 88 },
      ];
      setRecentReports(mockReports);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    }
  };

  return (
    <div className="dashboard-container">
      <div className="dashboard-header">
        <h1 className="dashboard-title">PRL Dashboard</h1>
        <p className="dashboard-subtitle">
          Welcome, {user.username || 'PRL'}! Monitor all courses and lectures under your stream.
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
          <div className="stat-number">{stats.totalReports}</div>
          <div className="stat-label">Reports</div>
        </div>
        <div className="stat-card">
          <div className="stat-number">{stats.avgAttendance}%</div>
          <div className="stat-label">Avg Attendance</div>
        </div>
      </div>

      <div className="features-grid">
        <Link to="/prl/courses" className="feature-card-link">
          <div className="feature-card">
            <div className="feature-icon">📚</div>
            <h3 className="feature-title">Courses</h3>
            <p className="feature-description">
              View all courses and lectures under your academic stream
            </p>
          </div>
        </Link>

        <Link to="/prl/reports" className="feature-card-link">
          <div className="feature-card">
            <div className="feature-icon">📊</div>
            <h3 className="feature-title">Reports</h3>
            <p className="feature-description">
              View lecture reports and provide feedback to lecturers
            </p>
          </div>
        </Link>

        <Link to="/prl/monitoring" className="feature-card-link">
          <div className="feature-card">
            <div className="feature-icon">👁️</div>
            <h3 className="feature-title">Monitoring</h3>
            <p className="feature-description">
              Monitor attendance and performance across all courses
            </p>
          </div>
        </Link>

        <Link to="/prl/rating" className="feature-card-link">
          <div className="feature-card">
            <div className="feature-icon">⭐</div>
            <h3 className="feature-title">Rating</h3>
            <p className="feature-description">
              View and analyze lecturer ratings and student feedback
            </p>
          </div>
        </Link>

        <Link to="/prl/classes" className="feature-card-link">
          <div className="feature-card">
            <div className="feature-icon">🏫</div>
            <h3 className="feature-title">Classes</h3>
            <p className="feature-description">
              Manage and monitor all classes in your academic stream
            </p>
          </div>
        </Link>
      </div>

      {recentReports.length > 0 && (
        <div style={{ marginTop: '3rem' }}>
          <div className="section-header">
            <h2 style={{ color: '#1e3a8a' }}>Recent Reports</h2>
            <Link to="/prl/reports" className="btn btn-secondary">
              View All Reports
            </Link>
          </div>
          <div className="table-container">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Lecturer</th>
                  <th>Course</th>
                  <th>Date</th>
                  <th>Attendance</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {recentReports.map(report => (
                  <tr key={report.id}>
                    <td>{report.lecturer}</td>
                    <td>{report.course}</td>
                    <td>{new Date(report.date).toLocaleDateString()}</td>
                    <td>{report.attendance}%</td>
                    <td>
                      <span className={`status ${report.attendance >= 80 ? 'present' : 'absent'}`}>
                        {report.attendance >= 80 ? 'Good' : 'Needs Attention'}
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

export default PRLDashboard;