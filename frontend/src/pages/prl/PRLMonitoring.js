import React, { useState, useEffect } from 'react';
import api from '../../utils/api';

const PRLMonitoring = () => {
  const [streamData, setStreamData] = useState([]);
  const [attendanceTrends, setAttendanceTrends] = useState([]);

  useEffect(() => {
    fetchMonitoringData();
  }, []);

  const fetchMonitoringData = async () => {
    try {
      // Mock data for stream monitoring
      const mockStreamData = [
        { course: 'CS101', lecturer: 'Dr. Smith', avgAttendance: 88, totalReports: 12, status: 'Good' },
        { course: 'CS102', lecturer: 'Dr. Johnson', avgAttendance: 82, totalReports: 8, status: 'Good' },
        { course: 'CS103', lecturer: 'Dr. Williams', avgAttendance: 75, totalReports: 6, status: 'Needs Attention' },
        { course: 'CS201', lecturer: 'Dr. Brown', avgAttendance: 91, totalReports: 10, status: 'Excellent' },
      ];

      const mockTrends = [
        { month: 'Jan', attendance: 85 },
        { month: 'Feb', attendance: 88 },
        { month: 'Mar', attendance: 82 },
        { month: 'Apr', attendance: 90 },
      ];

      setStreamData(mockStreamData);
      setAttendanceTrends(mockTrends);
    } catch (error) {
      console.error('Error fetching monitoring data:', error);
    }
  };

  return (
    <div className="dashboard-container">
      <div className="dashboard-header">
        <h1 className="dashboard-title">PRL - Monitoring</h1>
        <p className="dashboard-subtitle">
          Monitor attendance and performance across all courses in your stream
        </p>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-number">84%</div>
          <div className="stat-label">Stream Avg Attendance</div>
        </div>
        <div className="stat-card">
          <div className="stat-number">4</div>
          <div className="stat-label">Active Courses</div>
        </div>
        <div className="stat-card">
          <div className="stat-number">36</div>
          <div className="stat-label">Total Reports</div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem', marginTop: '2rem' }}>
        <div className="table-container">
          <h3 style={{ marginBottom: '1rem', color: '#1e3a8a' }}>Course Performance</h3>
          <table className="data-table">
            <thead>
              <tr>
                <th>Course</th>
                <th>Lecturer</th>
                <th>Avg Attendance</th>
                <th>Reports</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {streamData.map((course, index) => (
                <tr key={index}>
                  <td>{course.course}</td>
                  <td>{course.lecturer}</td>
                  <td>{course.avgAttendance}%</td>
                  <td>{course.totalReports}</td>
                  <td>
                    <span className={`status ${
                      course.status === 'Excellent' ? 'present' : 
                      course.status === 'Good' ? 'present' : 
                      'absent'
                    }`}>
                      {course.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="table-container">
          <h3 style={{ marginBottom: '1rem', color: '#1e3a8a' }}>Attendance Trends</h3>
          <table className="data-table">
            <thead>
              <tr>
                <th>Month</th>
                <th>Attendance Rate</th>
                <th>Trend</th>
              </tr>
            </thead>
            <tbody>
              {attendanceTrends.map((trend, index) => (
                <tr key={index}>
                  <td>{trend.month}</td>
                  <td>{trend.attendance}%</td>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <div style={{ 
                        width: '100px', 
                        height: '8px', 
                        backgroundColor: '#e5e7eb',
                        borderRadius: '4px',
                        overflow: 'hidden'
                      }}>
                        <div style={{
                          width: `${trend.attendance}%`,
                          height: '100%',
                          backgroundColor: '#3b82f6'
                        }}></div>
                      </div>
                      <span style={{ 
                        color: trend.attendance >= 85 ? '#10b981' : 
                               trend.attendance >= 75 ? '#f59e0b' : '#ef4444'
                      }}>
                        {trend.attendance >= 85 ? '↑' : 
                         trend.attendance >= 75 ? '→' : '↓'}
                      </span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default PRLMonitoring;