import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import api from '../../utils/api';

const PRLReports = () => {
  const [reports, setReports] = useState([]);
  const [selectedReport, setSelectedReport] = useState(null);
  const [feedback, setFeedback] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchReports();
  }, []);

  const fetchReports = async () => {
    try {
      const response = await api.get('/reports');
      setReports(response.data.reports || []);
    } catch (error) {
      console.error('Error fetching reports:', error);
      setReports([]);
    } finally {
      setLoading(false);
    }
  };

  const handleAddFeedback = async (reportId) => {
    if (!feedback.trim()) {
      toast.error('Please enter feedback');
      return;
    }

    try {
      // In real app, this would be an API call to add feedback
      console.log('Adding feedback:', { reportId, feedback });
      toast.success('Feedback added successfully!');
      setFeedback('');
      setSelectedReport(null);
    } catch (error) {
      console.error('Error adding feedback:', error);
      toast.error('Failed to add feedback');
    }
  };

  if (loading) {
    return <div className="dashboard-container loading">Loading reports...</div>;
  }

  return (
    <div className="dashboard-container">
      <div className="dashboard-header">
        <h1 className="dashboard-title">PRL - Reports</h1>
        <p className="dashboard-subtitle">
          View lecture reports and provide feedback to lecturers
        </p>
      </div>

      <div className="table-container">
        <table className="data-table">
          <thead>
            <tr>
              <th>Date</th>
              <th>Lecturer</th>
              <th>Course</th>
              <th>Class</th>
              <th>Attendance</th>
              <th>Topic</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {reports.map(report => (
              <tr key={report.id}>
                <td>{report.date_of_lecture ? new Date(report.date_of_lecture).toLocaleDateString() : 'N/A'}</td>
                <td>{report.lecturer_name || 'N/A'}</td>
                <td>{report.course_name || 'N/A'}</td>
                <td>{report.class_name || 'N/A'}</td>
                <td>
                  {report.actual_students_present && report.total_registered_students ? 
                    `${report.actual_students_present}/${report.total_registered_students}` : 'N/A'
                  }
                </td>
                <td>{(report.topic_taught || '').substring(0, 30)}...</td>
                <td>
                  <span className={`status ${report.actual_students_present / report.total_registered_students >= 0.8 ? 'present' : 'absent'}`}>
                    {report.actual_students_present / report.total_registered_students >= 0.8 ? 'Good' : 'Review'}
                  </span>
                </td>
                <td>
                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <button 
                      className="btn btn-primary" 
                      style={{ padding: '0.25rem 0.5rem', fontSize: '0.875rem' }}
                      onClick={() => setSelectedReport(report)}
                    >
                      Add Feedback
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        
        {reports.length === 0 && (
          <div style={{ textAlign: 'center', padding: '2rem', color: '#6b7280' }}>
            No reports available.
          </div>
        )}
      </div>

      {/* Feedback Modal */}
      {selectedReport && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0,0,0,0.5)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000
        }}>
          <div style={{
            background: 'white',
            padding: '2rem',
            borderRadius: '1rem',
            width: '90%',
            maxWidth: '500px'
          }}>
            <h3 style={{ marginBottom: '1rem', color: '#1e3a8a' }}>
              Add Feedback for {selectedReport.lecturer_name}
            </h3>
            <div className="form-group">
              <label className="form-label">Feedback</label>
              <textarea
                className="form-input form-textarea"
                value={feedback}
                onChange={(e) => setFeedback(e.target.value)}
                placeholder="Enter your feedback for this lecture report..."
                rows="4"
              />
            </div>
            <div style={{ display: 'flex', gap: '1rem', marginTop: '1.5rem' }}>
              <button 
                className="btn btn-primary"
                onClick={() => handleAddFeedback(selectedReport.id)}
              >
                Submit Feedback
              </button>
              <button 
                className="btn btn-secondary"
                onClick={() => {
                  setSelectedReport(null);
                  setFeedback('');
                }}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PRLReports;