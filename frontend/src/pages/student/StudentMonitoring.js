import React, { useState, useEffect } from 'react';
import api from '../../utils/api';

const StudentMonitoring = () => {
  const [attendanceData, setAttendanceData] = useState([]);
  const [performanceData, setPerformanceData] = useState([]);

  useEffect(() => {
    fetchMonitoringData();
  }, []);

  const fetchMonitoringData = async () => {
    try {
      // Mock data
      const mockAttendance = [
        { month: 'Jan', rate: 85 },
        { month: 'Feb', rate: 90 },
        { month: 'Mar', rate: 88 },
        { month: 'Apr', rate: 92 },
      ];
      
      const mockPerformance = [
        { course: 'Programming', grade: 'A', attendance: 90 },
        { course: 'Database', grade: 'B+', attendance: 85 },
        { course: 'Web Dev', grade: 'A-', attendance: 88 },
      ];
      
      setAttendanceData(mockAttendance);
      setPerformanceData(mockPerformance);
    } catch (error) {
      console.error('Error fetching monitoring data:', error);
    }
  };

  return (
    <div className="dashboard-container">
      <div className="dashboard-header">
        <h1 className="dashboard-title">Student Monitoring</h1>
        <p className="dashboard-subtitle">
          Track your attendance patterns and academic performance
        </p>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-number">88%</div>
          <div className="stat-label">Overall Attendance</div>
        </div>
        <div className="stat-card">
          <div className="stat-number">A-</div>
          <div className="stat-label">Average Grade</div>
        </div>
        <div className="stat-card">
          <div className="stat-number">12</div>
          <div className="stat-label">Completed Courses</div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem', marginTop: '2rem' }}>
        <div className="table-container">
          <h3 style={{ marginBottom: '1rem', color: '#1e3a8a' }}>Course Performance</h3>
          <table className="data-table">
            <thead>
              <tr>
                <th>Course</th>
                <th>Grade</th>
                <th>Attendance</th>
              </tr>
            </thead>
            <tbody>
              {performanceData.map((course, index) => (
                <tr key={index}>
                  <td>{course.course}</td>
                  <td>{course.grade}</td>
                  <td>{course.attendance}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="table-container">
          <h3 style={{ marginBottom: '1rem', color: '#1e3a8a' }}>Monthly Attendance</h3>
          <table className="data-table">
            <thead>
              <tr>
                <th>Month</th>
                <th>Attendance Rate</th>
              </tr>
            </thead>
            <tbody>
              {attendanceData.map((month, index) => (
                <tr key={index}>
                  <td>{month.month}</td>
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
                          width: `${month.rate}%`,
                          height: '100%',
                          backgroundColor: '#10b981'
                        }}></div>
                      </div>
                      <span>{month.rate}%</span>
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

export default StudentMonitoring;