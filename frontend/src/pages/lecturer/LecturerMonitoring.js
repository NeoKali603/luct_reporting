import React, { useState, useEffect } from 'react';
import api from '../../utils/api';

const LecturerMonitoring = () => {
  const [attendanceData, setAttendanceData] = useState([]);
  const [classPerformance, setClassPerformance] = useState([]);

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
    fetchMonitoringData();
  }, []);

  const fetchMonitoringData = async () => {
    try {
      // Mock data since we don't have specific API endpoints
      const mockAttendance = [
        { class: 'CS101', week: '1', attendance: 85 },
        { class: 'CS101', week: '2', attendance: 88 },
        { class: 'CS101', week: '3', attendance: 92 },
        { class: 'CS102', week: '1', attendance: 78 },
        { class: 'CS102', week: '2', attendance: 82 },
        { class: 'CS102', week: '3', attendance: 85 },
      ];
      
      const mockPerformance = [
        { class: 'CS101', totalStudents: 45, avgAttendance: 88, reports: 12 },
        { class: 'CS102', totalStudents: 38, avgAttendance: 82, reports: 8 },
      ];
      
      setAttendanceData(mockAttendance);
      setClassPerformance(mockPerformance);
    } catch (error) {
      console.error('Error fetching monitoring data:', error);
    }
  };

  return (
    <div className="dashboard-container">
      <div className="dashboard-header">
        <h1 className="dashboard-title">Lecturer Monitoring</h1>
        <p className="dashboard-subtitle">
          Monitor class attendance patterns and performance metrics
        </p>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-number">85%</div>
          <div className="stat-label">Overall Attendance</div>
        </div>
        <div className="stat-card">
          <div className="stat-number">2</div>
          <div className="stat-label">Active Classes</div>
        </div>
        <div className="stat-card">
          <div className="stat-number">20</div>
          <div className="stat-label">Total Reports</div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem', marginTop: '2rem' }}>
        <div className="table-container">
          <h3 style={{ marginBottom: '1rem', color: '#1e3a8a' }}>Class Performance</h3>
          <table className="data-table">
            <thead>
              <tr>
                <th>Class</th>
                <th>Total Students</th>
                <th>Avg Attendance</th>
                <th>Reports</th>
              </tr>
            </thead>
            <tbody>
              {classPerformance.map((classItem, index) => (
                <tr key={index}>
                  <td>{classItem.class}</td>
                  <td>{classItem.totalStudents}</td>
                  <td>{classItem.avgAttendance}%</td>
                  <td>{classItem.reports}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="table-container">
          <h3 style={{ marginBottom: '1rem', color: '#1e3a8a' }}>Weekly Attendance</h3>
          <table className="data-table">
            <thead>
              <tr>
                <th>Class</th>
                <th>Week</th>
                <th>Attendance Rate</th>
              </tr>
            </thead>
            <tbody>
              {attendanceData.map((record, index) => (
                <tr key={index}>
                  <td>{record.class}</td>
                  <td>Week {record.week}</td>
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
                          width: `${record.attendance}%`,
                          height: '100%',
                          backgroundColor: '#3b82f6'
                        }}></div>
                      </div>
                      <span>{record.attendance}%</span>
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

export default LecturerMonitoring;