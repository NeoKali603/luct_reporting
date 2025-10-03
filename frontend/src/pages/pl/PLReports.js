import React, { useState, useEffect } from 'react';
import api from '../../utils/api';

const PLReports = () => {
  const [reports, setReports] = useState([]);
  const [summary, setSummary] = useState({});

  useEffect(() => {
    fetchReports();
  }, []);

  const fetchReports = async () => {
    try {
      // Mock data for program reports
      const mockReports = [
        { 
          id: 1, 
          prl: 'Dr. Anderson', 
          stream: 'Computer Science',
          period: 'January 2024',
          total_reports: 36,
          avg_attendance: 84,
          status: 'Reviewed',
          submitted_date: '2024-01-31'
        },
        { 
          id: 2, 
          prl: 'Dr. Davis', 
          stream: 'Information Technology',
          period: 'January 2024',
          total_reports: 28,
          avg_attendance: 79,
          status: 'Pending Review',
          submitted_date: '2024-01-31'
        },
        { 
          id: 3, 
          prl: 'Dr. Wilson', 
          stream: 'Software Engineering',
          period: 'January 2024',
          total_reports: 32,
          avg_attendance: 87,
          status: 'Reviewed',
          submitted_date: '2024-01-30'
        },
      ];

      const mockSummary = {
        totalReports: 96,
        avgAttendance: 83,
        pendingReviews: 1,
        completedReviews: 2
      };

      setReports(mockReports);
      setSummary(mockSummary);
    } catch (error) {
      console.error('Error fetching reports:', error);
    }
  };

  return (
    <div className="dashboard-container">
      <div className="dashboard-header">
        <h1 className="dashboard-title">Program Leader - Reports</h1>
        <p className="dashboard-subtitle">
          View reports from PRLs and monitor program performance
        </p>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-number">{summary.totalReports}</div>
          <div className="stat-label">Total Reports</div>
        </div>
        <div className="stat-card">
          <div className="stat-number">{summary.avgAttendance}%</div>
          <div className="stat-label">Avg Attendance</div>
        </div>
        <div className="stat-card">
          <div className="stat-number">{summary.pendingReviews}</div>
          <div className="stat-label">Pending Reviews</div>
        </div>
        <div className="stat-card">
          <div className="stat-number">{summary.completedReviews}</div>
          <div className="stat-label">Completed Reviews</div>
        </div>
      </div>

      <div className="table-container" style={{ marginTop: '2rem' }}>
        <h3 style={{ marginBottom: '1rem', color: '#1e3a8a' }}>PRL Reports Summary</h3>
        <table className="data-table">
          <thead>
            <tr>
              <th>PRL</th>
              <th>Stream</th>
              <th>Period</th>
              <th>Total Reports</th>
              <th>Avg Attendance</th>
              <th>Status</th>
              <th>Submitted Date</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {reports.map(report => (
              <tr key={report.id}>
                <td>{report.prl}</td>
                <td>{report.stream}</td>
                <td>{report.period}</td>
                <td>{report.total_reports}</td>
                <td>{report.avg_attendance}%</td>
                <td>
                  <span className={`status ${report.status === 'Reviewed' ? 'present' : 'absent'}`}>
                    {report.status}
                  </span>
                </td>
                <td>{new Date(report.submitted_date).toLocaleDateString()}</td>
                <td>
                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <button className="btn btn-primary" style={{ padding: '0.25rem 0.5rem', fontSize: '0.875rem' }}>
                      View Details
                    </button>
                    {report.status === 'Pending Review' && (
                      <button className="btn btn-secondary" style={{ padding: '0.25rem 0.5rem', fontSize: '0.875rem' }}>
                        Review
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        
        {reports.length === 0 && (
          <div style={{ textAlign: 'center', padding: '2rem', color: '#6b7280' }}>
            No reports available from PRLs.
          </div>
        )}
      </div>
    </div>
  );
};

export default PLReports;