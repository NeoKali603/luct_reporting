import React, { useState, useEffect } from 'react';
import api from '../../utils/api';
import './PLReports.css';

const PLReports = () => {
  const [reports, setReports] = useState([]);
  const [summary, setSummary] = useState({});
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [showGenerateReportModal, setShowGenerateReportModal] = useState(false);
  const [selectedReport, setSelectedReport] = useState(null);
  const [reviewDetails, setReviewDetails] = useState({});
  const [reportConfig, setReportConfig] = useState({
    reportType: 'summary',
    dateRange: 'current_month',
    streams: []
  });
  const [notification, setNotification] = useState({ show: false, message: '', type: '' });

  useEffect(() => {
    fetchReports();
  }, []);

  // Show notification function
  const showNotification = (message, type = 'success') => {
    setNotification({ show: true, message, type });
    setTimeout(() => {
      setNotification({ show: false, message: '', type: '' });
    }, 3000);
  };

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
          submitted_date: '2024-01-31',
          review_date: '2024-02-01',
          reviewed_by: 'Dr. Program Leader',
          review_notes: 'All reports are comprehensive and well-documented. Attendance patterns show improvement from previous period.',
          courses: [
            { name: 'Introduction to Programming', attendance: 88, reports: 12 },
            { name: 'Data Structures', attendance: 82, reports: 8 },
            { name: 'Database Systems', attendance: 85, reports: 10 },
            { name: 'Web Development', attendance: 81, reports: 6 }
          ]
        },
        { 
          id: 2, 
          prl: 'Dr. Davis', 
          stream: 'Information Technology',
          period: 'January 2024',
          total_reports: 28,
          avg_attendance: 79,
          status: 'Pending Review',
          submitted_date: '2024-01-31',
          courses: [
            { name: 'Network Fundamentals', attendance: 76, reports: 7 },
            { name: 'System Administration', attendance: 82, reports: 8 },
            { name: 'Cybersecurity Basics', attendance: 75, reports: 6 },
            { name: 'IT Project Management', attendance: 83, reports: 7 }
          ]
        },
        { 
          id: 3, 
          prl: 'Dr. Wilson', 
          stream: 'Software Engineering',
          period: 'January 2024',
          total_reports: 32,
          avg_attendance: 87,
          status: 'Reviewed',
          submitted_date: '2024-01-30',
          review_date: '2024-01-31',
          reviewed_by: 'Dr. Program Leader',
          review_notes: 'Excellent performance across all courses. Software Engineering stream shows consistent high attendance.',
          courses: [
            { name: 'Object-Oriented Programming', attendance: 89, reports: 10 },
            { name: 'Software Design Patterns', attendance: 85, reports: 8 },
            { name: 'Agile Methodology', attendance: 88, reports: 7 },
            { name: 'Testing and QA', attendance: 86, reports: 7 }
          ]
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
      showNotification('Error fetching reports', 'error');
    }
  };

  const handleStatusClick = (report) => {
    if (report.status === 'Reviewed') {
      setReviewDetails({
        reviewedBy: report.reviewed_by,
        reviewDate: report.review_date,
        reviewNotes: report.review_notes
      });
      setShowReviewModal(true);
    } else if (report.status === 'Pending Review') {
      handleReviewReport(report);
    }
  };

  const handleViewDetails = (report) => {
    setSelectedReport(report);
    setShowDetailsModal(true);
  };

  const handleReviewReport = (report) => {
    setSelectedReport(report);
    showNotification(`Review form would open for ${report.prl}'s ${report.period} report`, 'info');
  };

  const handleSubmitReview = (reportId, reviewData) => {
    setReports(prev => prev.map(report => 
      report.id === reportId 
        ? { 
            ...report, 
            status: 'Reviewed',
            review_date: new Date().toISOString().split('T')[0],
            reviewed_by: 'Dr. Program Leader',
            review_notes: reviewData.notes
          }
        : report
    ));
    setShowReviewModal(false);
    showNotification('Review submitted successfully!');
  };

  const handleGenerateReport = () => {
    setShowGenerateReportModal(true);
  };

  const handleReportConfigChange = (field, value) => {
    setReportConfig(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleStreamToggle = (stream) => {
    setReportConfig(prev => ({
      ...prev,
      streams: prev.streams.includes(stream)
        ? prev.streams.filter(s => s !== stream)
        : [...prev.streams, stream]
    }));
  };

  const generateExcelReport = (reports, config) => {
    let csvContent = '';
    
    // Header row
    const headers = [
      'PRL',
      'Stream', 
      'Period',
      'Total Reports',
      'Average Attendance (%)',
      'Status',
      'Submitted Date',
      'Reviewed By',
      'Review Date',
      'Review Notes'
    ];
    
    csvContent += headers.join(',') + '\n';
    
    // Data rows
    reports.forEach(report => {
      const row = [
        `"${report.prl}"`,
        `"${report.stream}"`,
        `"${report.period}"`,
        report.total_reports,
        report.avg_attendance,
        `"${report.status}"`,
        `"${report.submitted_date}"`,
        `"${report.reviewed_by || 'N/A'}"`,
        `"${report.review_date || 'N/A'}"`,
        `"${(report.review_notes || '').replace(/"/g, '""')}"` // Escape quotes in notes
      ];
      csvContent += row.join(',') + '\n';
      
      // Add course details for detailed reports
      if (config.reportType === 'detailed' && report.courses && report.courses.length > 0) {
        csvContent += 'Course Details,,,,,,,,\n';
        report.courses.forEach(course => {
          const courseRow = [
            '', '', // Empty PRL and Stream
            `"${course.name}"`,
            course.reports,
            course.attendance,
            '', '', '', '', '' // Empty remaining columns
          ];
          csvContent += courseRow.join(',') + '\n';
        });
        csvContent += '\n';
      }
    });
    
    return csvContent;
  };

  const generateReport = async () => {
    try {
      // Filter reports based on selected streams
      const filteredReports = reports.filter(report => 
        reportConfig.streams.length === 0 || reportConfig.streams.includes(report.stream)
      );

      if (filteredReports.length === 0) {
        showNotification('No data available for the selected streams', 'error');
        return;
      }

      // Generate Excel content
      const excelContent = generateExcelReport(filteredReports, reportConfig);
      
      // Create and download the Excel file
      const blob = new Blob([excelContent], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `program-report-${new Date().toISOString().split('T')[0]}.csv`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);

      showNotification(`Excel report generated successfully with ${filteredReports.length} records!`);
      setShowGenerateReportModal(false);

    } catch (error) {
      console.error('Error generating report:', error);
      showNotification('Failed to generate report', 'error');
    }
  };

  const generateQuickReport = (type) => {
    const quickConfigs = {
      monthly_summary: {
        reportType: 'summary',
        dateRange: 'current_month',
        streams: []
      },
      attendance_analysis: {
        reportType: 'attendance',
        dateRange: 'last_3_months',
        streams: []
      },
      performance_review: {
        reportType: 'performance',
        dateRange: 'current_quarter',
        streams: []
      }
    };

    setReportConfig(quickConfigs[type]);
    
    // Use setTimeout to ensure state is updated before generating report
    setTimeout(() => {
      generateReport();
    }, 100);
  };

  return (
    <div className="dashboard-container">
      {/* Notification Banner */}
      {notification.show && (
        <div className={`notification-banner ${notification.type}`}>
          {notification.message}
          <button 
            className="notification-close"
            onClick={() => setNotification({ show: false, message: '', type: '' })}
          >
            ×
          </button>
        </div>
      )}

      <div className="dashboard-header">
        <h1 className="dashboard-title">Program Leader - Reports</h1>
        <p className="dashboard-subtitle">
          View reports from PRLs and monitor program performance
        </p>
        <button 
          className="btn btn-primary"
          onClick={handleGenerateReport}
        >
          📊 Generate Excel Report
        </button>
      </div>

      {/* Quick Report Buttons */}
      <div className="quick-reports-section">
        <h3>Quick Excel Reports</h3>
        <div className="quick-reports-grid">
          <button 
            className="quick-report-btn"
            onClick={() => generateQuickReport('monthly_summary')}
          >
            <div className="report-icon">📈</div>
            <div className="report-info">
              <div className="report-title">Monthly Summary</div>
              <div className="report-desc">Overall program performance</div>
            </div>
          </button>
          <button 
            className="quick-report-btn"
            onClick={() => generateQuickReport('attendance_analysis')}
          >
            <div className="report-icon">👥</div>
            <div className="report-info">
              <div className="report-title">Attendance Analysis</div>
              <div className="report-desc">Detailed attendance trends</div>
            </div>
          </button>
          <button 
            className="quick-report-btn"
            onClick={() => generateQuickReport('performance_review')}
          >
            <div className="report-icon">⭐</div>
            <div className="report-info">
              <div className="report-title">Performance Review</div>
              <div className="report-desc">Stream-wise performance</div>
            </div>
          </button>
        </div>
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
                  <span 
                    className={`status ${report.status === 'Reviewed' ? 'present' : 'absent'} clickable-status`}
                    onClick={() => handleStatusClick(report)}
                  >
                    {report.status}
                  </span>
                </td>
                <td>{new Date(report.submitted_date).toLocaleDateString()}</td>
                <td>
                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <button 
                      className="btn btn-primary" 
                      style={{ padding: '0.25rem 0.5rem', fontSize: '0.875rem' }}
                      onClick={() => handleViewDetails(report)}
                    >
                      View Details
                    </button>
                    {report.status === 'Pending Review' && (
                      <button 
                        className="btn btn-secondary" 
                        style={{ padding: '0.25rem 0.5rem', fontSize: '0.875rem' }}
                        onClick={() => handleReviewReport(report)}
                      >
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

      {/* Generate Report Modal */}
      {showGenerateReportModal && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h3>Generate Excel Report</h3>
              <button 
                className="modal-close"
                onClick={() => setShowGenerateReportModal(false)}
              >
                ×
              </button>
            </div>
            <div className="modal-body">
              <div className="report-config-section">
                <div className="config-group">
                  <label className="config-label">Report Type</label>
                  <select 
                    className="config-input"
                    value={reportConfig.reportType}
                    onChange={(e) => handleReportConfigChange('reportType', e.target.value)}
                  >
                    <option value="summary">Summary Report</option>
                    <option value="detailed">Detailed Analysis</option>
                    <option value="attendance">Attendance Report</option>
                    <option value="performance">Performance Review</option>
                  </select>
                </div>

                <div className="config-group">
                  <label className="config-label">Date Range</label>
                  <select 
                    className="config-input"
                    value={reportConfig.dateRange}
                    onChange={(e) => handleReportConfigChange('dateRange', e.target.value)}
                  >
                    <option value="current_month">Current Month</option>
                    <option value="last_month">Last Month</option>
                    <option value="current_quarter">Current Quarter</option>
                    <option value="last_3_months">Last 3 Months</option>
                    <option value="current_year">Current Year</option>
                  </select>
                </div>

                <div className="config-group">
                  <label className="config-label">Streams to Include</label>
                  <div className="streams-options">
                    {['Computer Science', 'Information Technology', 'Software Engineering'].map(stream => (
                      <label key={stream} className="checkbox-option">
                        <input
                          type="checkbox"
                          checked={reportConfig.streams.includes(stream)}
                          onChange={() => handleStreamToggle(stream)}
                        />
                        <span>{stream}</span>
                      </label>
                    ))}
                  </div>
                  <small className="helper-text">
                    Leave unchecked to include all streams
                  </small>
                </div>
              </div>

              <div className="report-preview">
                <h4>Report Preview</h4>
                <div className="preview-content">
                  <p><strong>Format:</strong> Excel (CSV)</p>
                  <p><strong>Type:</strong> {reportConfig.reportType.replace('_', ' ').toUpperCase()}</p>
                  <p><strong>Date Range:</strong> {reportConfig.dateRange.replace('_', ' ')}</p>
                  <p><strong>Streams:</strong> {reportConfig.streams.length === 0 ? 'All Streams' : reportConfig.streams.join(', ')}</p>
                  <p><strong>Records:</strong> {reports.filter(report => 
                    reportConfig.streams.length === 0 || reportConfig.streams.includes(report.stream)
                  ).length} reports</p>
                </div>
              </div>
            </div>
            <div className="modal-footer">
              <button 
                className="btn btn-secondary"
                onClick={() => setShowGenerateReportModal(false)}
              >
                Cancel
              </button>
              <button 
                className="btn btn-primary"
                onClick={generateReport}
              >
                Generate Excel Report
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Review Details Modal */}
      {showReviewModal && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h3>Review Details - {selectedReport?.prl}</h3>
              <button 
                className="modal-close"
                onClick={() => setShowReviewModal(false)}
              >
                ×
              </button>
            </div>
            <div className="modal-body">
              <div className="review-details">
                <div className="detail-row">
                  <strong>Reviewed By:</strong>
                  <span>{reviewDetails.reviewedBy}</span>
                </div>
                <div className="detail-row">
                  <strong>Review Date:</strong>
                  <span>{new Date(reviewDetails.reviewDate).toLocaleDateString()}</span>
                </div>
                <div className="detail-row">
                  <strong>Review Notes:</strong>
                  <p className="review-notes">{reviewDetails.reviewNotes}</p>
                </div>
                <div className="detail-row">
                  <strong>Stream:</strong>
                  <span>{selectedReport?.stream}</span>
                </div>
                <div className="detail-row">
                  <strong>Period:</strong>
                  <span>{selectedReport?.period}</span>
                </div>
              </div>
            </div>
            <div className="modal-footer">
              <button 
                className="btn btn-primary"
                onClick={() => setShowReviewModal(false)}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Report Details Modal */}
      {showDetailsModal && selectedReport && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h3>Report Details - {selectedReport.prl}</h3>
              <button 
                className="modal-close"
                onClick={() => setShowDetailsModal(false)}
              >
                ×
              </button>
            </div>
            <div className="modal-body">
              <div className="report-summary">
                <div className="summary-grid">
                  <div className="summary-item">
                    <strong>Stream:</strong>
                    <span>{selectedReport.stream}</span>
                  </div>
                  <div className="summary-item">
                    <strong>Period:</strong>
                    <span>{selectedReport.period}</span>
                  </div>
                  <div className="summary-item">
                    <strong>Total Reports:</strong>
                    <span>{selectedReport.total_reports}</span>
                  </div>
                  <div className="summary-item">
                    <strong>Average Attendance:</strong>
                    <span>{selectedReport.avg_attendance}%</span>
                  </div>
                  <div className="summary-item">
                    <strong>Status:</strong>
                    <span className={`status ${selectedReport.status === 'Reviewed' ? 'present' : 'absent'}`}>
                      {selectedReport.status}
                    </span>
                  </div>
                  <div className="summary-item">
                    <strong>Submitted Date:</strong>
                    <span>{new Date(selectedReport.submitted_date).toLocaleDateString()}</span>
                  </div>
                </div>
              </div>

              <div className="courses-breakdown">
                <h4>Course Breakdown</h4>
                <table className="details-table">
                  <thead>
                    <tr>
                      <th>Course Name</th>
                      <th>Attendance</th>
                      <th>Reports</th>
                    </tr>
                  </thead>
                  <tbody>
                    {selectedReport.courses?.map((course, index) => (
                      <tr key={index}>
                        <td>{course.name}</td>
                        <td>{course.attendance}%</td>
                        <td>{course.reports}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
            <div className="modal-footer">
              <button 
                className="btn btn-primary"
                onClick={() => setShowDetailsModal(false)}
              >
                Close
              </button>
              {selectedReport.status === 'Pending Review' && (
                <button 
                  className="btn btn-secondary"
                  onClick={() => handleReviewReport(selectedReport)}
                >
                  Start Review
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PLReports;