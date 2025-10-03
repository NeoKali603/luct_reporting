import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../utils/api';

const StudentDashboard = () => {
  const [attendance, setAttendance] = useState([]);
  const [stats, setStats] = useState({
    totalClasses: 0,
    attendanceRate: 0,
    pendingAssignments: 0
  });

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
    fetchAttendanceData();
  }, []);

  const fetchAttendanceData = async () => {
    try {
      // Mock data - in real app, this would come from API
      const mockAttendance = [
        { id: 1, course: 'Introduction to Programming', date: '2024-01-15', present: true },
        { id: 2, course: 'Database Systems', date: '2024-01-16', present: true },
        { id: 3, course: 'Web Development', date: '2024-01-17', present: false },
      ];
      setAttendance(mockAttendance);
      
      setStats({
        totalClasses: 12,
        attendanceRate: 85.5,
        pendingAssignments: 3
      });
    } catch (error) {
      console.error('Error fetching attendance data:', error);
    }
  };

  return (
    <div className="dashboard-container">
      <div className="dashboard-header">
        <h1 className="dashboard-title">Student Dashboard</h1>
        <p className="dashboard-subtitle">
          Welcome back, {user.username || 'Student'}! Track your attendance and academic progress.
        </p>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-number">{stats.totalClasses}</div>
          <div className="stat-label">Total Classes</div>
        </div>
        <div className="stat-card">
          <div className="stat-number">{stats.attendanceRate}%</div>
          <div className="stat-label">Attendance Rate</div>
        </div>
        <div className="stat-card">
          <div className="stat-number">{stats.pendingAssignments}</div>
          <div className="stat-label">Pending Tasks</div>
        </div>
      </div>

      <div className="features-grid">
        <Link to="/student/monitoring" className="feature-card-link">
          <div className="feature-card">
            <div className="feature-icon">📊</div>
            <h3 className="feature-title">Monitoring</h3>
            <p className="feature-description">
              Monitor your attendance records and academic performance
            </p>
          </div>
        </Link>

        <Link to="/student/rating" className="feature-card-link">
          <div className="feature-card">
            <div className="feature-icon">⭐</div>
            <h3 className="feature-title">Rating</h3>
            <p className="feature-description">
              Provide ratings and feedback for your lectures and courses
            </p>
          </div>
        </Link>

        <div className="feature-card">
          <div className="feature-icon">📚</div>
          <h3 className="feature-title">Course Materials</h3>
          <p className="feature-description">
            Access your course materials and learning resources
          </p>
        </div>
      </div>

      <div style={{ marginTop: '3rem' }}>
        <h2 style={{ marginBottom: '1rem', color: '#1e3a8a' }}>Recent Attendance</h2>
        <div className="table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th>Course</th>
                <th>Date</th>
                <th>Status</th>
                <th>Lecturer</th>
              </tr>
            </thead>
            <tbody>
              {attendance.map(record => (
                <tr key={record.id}>
                  <td>{record.course}</td>
                  <td>{new Date(record.date).toLocaleDateString()}</td>
                  <td>
                    <span className={`status ${record.present ? 'present' : 'absent'}`}>
                      {record.present ? 'Present' : 'Absent'}
                    </span>
                  </td>
                  <td>Dr. {record.course.split(' ')[0]} Lecturer</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default StudentDashboard;