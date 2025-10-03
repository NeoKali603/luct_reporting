import React, { useState, useEffect } from 'react';
import api from '../../utils/api';

const PLMonitoring = () => {
  const [programData, setProgramData] = useState([]);
  const [performanceMetrics, setPerformanceMetrics] = useState({});

  useEffect(() => {
    fetchMonitoringData();
  }, []);

  const fetchMonitoringData = async () => {
    try {
      // Mock data for program monitoring
      const mockProgramData = [
        { 
          stream: 'Computer Science', 
          prl: 'Dr. Anderson',
          total_courses: 8,
          total_lecturers: 6,
          avg_attendance: 84,
          avg_rating: 4.6,
          status: 'Excellent'
        },
        { 
          stream: 'Information Technology', 
          prl: 'Dr. Davis',
          total_courses: 6,
          total_lecturers: 5,
          avg_attendance: 79,
          avg_rating: 4.3,
          status: 'Good'
        },
        { 
          stream: 'Software Engineering', 
          prl: 'Dr. Wilson',
          total_courses: 7,
          total_lecturers: 5,
          avg_attendance: 87,
          avg_rating: 4.7,
          status: 'Excellent'
        },
      ];

      const mockMetrics = {
        overallAttendance: 83,
        overallRating: 4.5,
        totalStudents: 1250,
        completionRate: 92
      };

      setProgramData(mockProgramData);
      setPerformanceMetrics(mockMetrics);
    } catch (error) {
      console.error('Error fetching monitoring data:', error);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'Excellent': return '#10b981';
      case 'Good': return '#3b82f6';
      case 'Needs Attention': return '#f59e0b';
      case 'Critical': return '#ef4444';
      default: return '#6b7280';
    }
  };

  return (
    <div className="dashboard-container">
      <div className="dashboard-header">
        <h1 className="dashboard-title">Program Leader - Monitoring</h1>
        <p className="dashboard-subtitle">
          Monitor overall program performance and attendance across all streams
        </p>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-number">{performanceMetrics.overallAttendance}%</div>
          <div className="stat-label">Overall Attendance</div>
        </div>
        <div className="stat-card">
          <div className="stat-number">{performanceMetrics.overallRating}</div>
          <div className="stat-label">Avg Rating</div>
        </div>
        <div className="stat-card">
          <div className="stat-number">{performanceMetrics.totalStudents}</div>
          <div className="stat-label">Total Students</div>
        </div>
        <div className="stat-card">
          <div className="stat-number">{performanceMetrics.completionRate}%</div>
          <div className="stat-label">Completion Rate</div>
        </div>
      </div>

      <div className="table-container" style={{ marginTop: '2rem' }}>
        <h3 style={{ marginBottom: '1rem', color: '#1e3a8a' }}>Stream Performance</h3>
        <table className="data-table">
          <thead>
            <tr>
              <th>Stream</th>
              <th>PRL</th>
              <th>Courses</th>
              <th>Lecturers</th>
              <th>Avg Attendance</th>
              <th>Avg Rating</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {programData.map((stream, index) => (
              <tr key={index}>
                <td>{stream.stream}</td>
                <td>{stream.prl}</td>
                <td>{stream.total_courses}</td>
                <td>{stream.total_lecturers}</td>
                <td>{stream.avg_attendance}%</td>
                <td>{stream.avg_rating}</td>
                <td>
                  <span 
                    className="status" 
                    style={{ 
                      backgroundColor: getStatusColor(stream.status) + '20',
                      color: getStatusColor(stream.status)
                    }}
                  >
                    {stream.status}
                  </span>
                </td>
                <td>
                  <button className="btn btn-primary" style={{ padding: '0.25rem 0.5rem', fontSize: '0.875rem' }}>
                    View Details
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        
        {programData.length === 0 && (
          <div style={{ textAlign: 'center', padding: '2rem', color: '#6b7280' }}>
            No program data available.
          </div>
        )}
      </div>
    </div>
  );
};

export default PLMonitoring;