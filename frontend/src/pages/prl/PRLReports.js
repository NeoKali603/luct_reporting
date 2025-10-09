import React, { useState, useEffect } from 'react';
import api from '../../utils/api';
import './PRLReports.css';

const PRLReports = () => {
  const [reports, setReports] = useState([]);
  const [summary, setSummary] = useState({});
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [showGenerateReportModal, setShowGenerateReportModal] = useState(false);
  const [showAddReportModal, setShowAddReportModal] = useState(false);
  const [selectedReport, setSelectedReport] = useState(null);
  const [reviewDetails, setReviewDetails] = useState({});
  const [reportConfig, setReportConfig] = useState({
    reportType: 'summary',
    dateRange: 'current_month',
    classes: []
  });
  const [notification, setNotification] = useState({ show: false, message: '', type: '' });

  // New report form state
  const [newReport, setNewReport] = useState({
    class_name: '',
    course_code: '',
    course_name: '',
    lecturer: '',
    period: '',
    total_students: '',
    attendance_rate: '',
    assignments_submitted: '',
    avg_assignment_score: '',
    activities: [
      { name: '', submissions: '', avg_score: '', max_score: '' }
    ]
  });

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
      // Mock data for PRL reports
      const mockReports = [
        { 
          id: 1, 
          class_name: 'CS101-A', 
          course_code: 'CS101',
          course_name: 'Introduction to Programming',
          lecturer: 'Dr. Smith',
          period: 'January 2024',
          total_students: 45,
          attendance_rate: 88,
          assignments_submitted: 42,
          avg_assignment_score: 78,
          status: 'Submitted',
          submitted_date: '2024-01-31',
          review_date: '2024-02-01',
          reviewed_by: 'Dr. Program Leader',
          review_notes: 'Good overall performance. Consider additional support for students scoring below 60%.',
          activities: [
            { name: 'Programming Assignment 1', submissions: 42, avg_score: 75, max_score: 100 },
            { name: 'Midterm Exam', submissions: 45, avg_score: 82, max_score: 100 },
            { name: 'Lab Exercise 1', submissions: 40, avg_score: 85, max_score: 50 }
          ]
        },
        { 
          id: 2, 
          class_name: 'CS101-B', 
          course_code: 'CS101',
          course_name: 'Introduction to Programming',
          lecturer: 'Dr. Smith',
          period: 'January 2024',
          total_students: 42,
          attendance_rate: 85,
          assignments_submitted: 38,
          avg_assignment_score: 81,
          status: 'Pending Review',
          submitted_date: '2024-01-31',
          activities: [
            { name: 'Programming Assignment 1', submissions: 38, avg_score: 79, max_score: 100 },
            { name: 'Midterm Exam', submissions: 42, avg_score: 84, max_score: 100 },
            { name: 'Lab Exercise 1', submissions: 35, avg_score: 88, max_score: 50 }
          ]
        },
        { 
          id: 3, 
          class_name: 'CS102-A', 
          course_code: 'CS102',
          course_name: 'Database Systems',
          lecturer: 'Dr. Johnson',
          period: 'January 2024',
          total_students: 38,
          attendance_rate: 92,
          assignments_submitted: 36,
          avg_assignment_score: 85,
          status: 'Reviewed',
          submitted_date: '2024-01-30',
          review_date: '2024-01-31',
          reviewed_by: 'Dr. Program Leader',
          review_notes: 'Excellent performance with high attendance and assignment completion rates.',
          activities: [
            { name: 'Database Design Project', submissions: 36, avg_score: 82, max_score: 100 },
            { name: 'SQL Queries Assignment', submissions: 38, avg_score: 88, max_score: 50 },
            { name: 'Midterm Exam', submissions: 38, avg_score: 85, max_score: 100 }
          ]
        },
      ];

      const mockSummary = {
        totalClasses: 3,
        avgAttendance: 88,
        pendingReviews: 1,
        completedReviews: 2,
        totalStudents: 125,
        avgAssignmentScore: 81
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
    showNotification(`Review form would open for ${report.class_name}'s ${report.period} report`, 'info');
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

  const handleAddReport = () => {
    setShowAddReportModal(true);
  };

  const handleReportConfigChange = (field, value) => {
    setReportConfig(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleClassToggle = (className) => {
    setReportConfig(prev => ({
      ...prev,
      classes: prev.classes.includes(className)
        ? prev.classes.filter(c => c !== className)
        : [...prev.classes, className]
    }));
  };

  // Handle new report input changes
  const handleNewReportChange = (e) => {
    const { name, value } = e.target;
    setNewReport(prev => ({
      ...prev,
      [name]: value
    }));
  };

  // Handle activity input changes
  const handleActivityChange = (index, field, value) => {
    const updatedActivities = [...newReport.activities];
    updatedActivities[index] = {
      ...updatedActivities[index],
      [field]: value
    };
    setNewReport(prev => ({
      ...prev,
      activities: updatedActivities
    }));
  };

  // Add new activity field
  const addActivity = () => {
    setNewReport(prev => ({
      ...prev,
      activities: [
        ...prev.activities,
        { name: '', submissions: '', avg_score: '', max_score: '' }
      ]
    }));
  };

  // Remove activity field
  const removeActivity = (index) => {
    if (newReport.activities.length > 1) {
      const updatedActivities = newReport.activities.filter((_, i) => i !== index);
      setNewReport(prev => ({
        ...prev,
        activities: updatedActivities
      }));
    }
  };

  // Submit new report
  const handleSubmitNewReport = async (e) => {
    e.preventDefault();
    try {
      const reportToAdd = {
        ...newReport,
        id: reports.length + 1,
        total_students: parseInt(newReport.total_students),
        attendance_rate: parseInt(newReport.attendance_rate),
        assignments_submitted: parseInt(newReport.assignments_submitted),
        avg_assignment_score: parseInt(newReport.avg_assignment_score),
        status: 'Submitted',
        submitted_date: new Date().toISOString().split('T')[0],
        activities: newReport.activities.map(activity => ({
          ...activity,
          submissions: parseInt(activity.submissions),
          avg_score: parseInt(activity.avg_score),
          max_score: parseInt(activity.max_score)
        }))
      };

      setReports([reportToAdd, ...reports]);
      setShowAddReportModal(false);
      
      // Reset form
      setNewReport({
        class_name: '',
        course_code: '',
        course_name: '',
        lecturer: '',
        period: '',
        total_students: '',
        attendance_rate: '',
        assignments_submitted: '',
        avg_assignment_score: '',
        activities: [
          { name: '', submissions: '', avg_score: '', max_score: '' }
        ]
      });

      showNotification('Class report submitted successfully!');
    } catch (error) {
      console.error('Error submitting report:', error);
      showNotification('Failed to submit report', 'error');
    }
  };

  const generateExcelReport = (reports, config) => {
    let csvContent = '';
    
    // Header row
    const headers = [
      'Class Name',
      'Course Code', 
      'Course Name',
      'Lecturer',
      'Period',
      'Total Students',
      'Attendance Rate (%)',
      'Assignments Submitted',
      'Average Assignment Score',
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
        `"${report.class_name}"`,
        `"${report.course_code}"`,
        `"${report.course_name}"`,
        `"${report.lecturer}"`,
        `"${report.period}"`,
        report.total_students,
        report.attendance_rate,
        report.assignments_submitted,
        report.avg_assignment_score,
        `"${report.status}"`,
        `"${report.submitted_date}"`,
        `"${report.reviewed_by || 'N/A'}"`,
        `"${report.review_date || 'N/A'}"`,
        `"${(report.review_notes || '').replace(/"/g, '""')}"`
      ];
      csvContent += row.join(',') + '\n';
      
      // Add activity details for detailed reports
      if (config.reportType === 'detailed' && report.activities && report.activities.length > 0) {
        csvContent += 'Activity Details,,,,,,,,,,,,\n';
        report.activities.forEach(activity => {
          const activityRow = [
            '', '', '', '', '', // Empty class details
            `"${activity.name}"`,
            activity.submissions,
            activity.avg_score,
            activity.max_score,
            '', '', '', '', '' // Empty remaining columns
          ];
          csvContent += activityRow.join(',') + '\n';
        });
        csvContent += '\n';
      }
    });
    
    return csvContent;
  };

  const generateReport = async () => {
    try {
      // Filter reports based on selected classes
      const filteredReports = reports.filter(report => 
        reportConfig.classes.length === 0 || reportConfig.classes.includes(report.class_name)
      );

      if (filteredReports.length === 0) {
        showNotification('No data available for the selected classes', 'error');
        return;
      }

      // Generate Excel content
      const excelContent = generateExcelReport(filteredReports, reportConfig);
      
      // Create and download the Excel file
      const blob = new Blob([excelContent], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `prl-class-report-${new Date().toISOString().split('T')[0]}.csv`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);

      showNotification(`Excel report generated successfully with ${filteredReports.length} class reports!`);
      setShowGenerateReportModal(false);

    } catch (error) {
      console.error('Error generating report:', error);
      showNotification('Failed to generate report', 'error');
    }
  };

  const generateQuickReport = (type) => {
    const quickConfigs = {
      class_performance: {
        reportType: 'summary',
        dateRange: 'current_month',
        classes: []
      },
      attendance_tracking: {
        reportType: 'attendance',
        dateRange: 'last_3_months',
        classes: []
      },
      assignment_analysis: {
        reportType: 'detailed',
        dateRange: 'current_quarter',
        classes: []
      }
    };

    setReportConfig(quickConfigs[type]);
    
    // Use setTimeout to ensure state is updated before generating report
    setTimeout(() => {
      generateReport();
    }, 100);
  };

  // Get current month and year for period field
  const getCurrentPeriod = () => {
    const now = new Date();
    const month = now.toLocaleString('default', { month: 'long' });
    const year = now.getFullYear();
    return `${month} ${year}`;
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
        <div>
          <h1 className="dashboard-title">PRL - Class Reports</h1>
          <p className="dashboard-subtitle">
            Manage and submit class performance reports for program review
          </p>
        </div>
        <div style={{ display: 'flex', gap: '1rem', alignItems: 'flex-start' }}>
          <button 
            className="btn btn-secondary"
            onClick={handleAddReport}
          >
            ➕ Add Report
          </button>
          <button 
            className="btn btn-primary"
            onClick={handleGenerateReport}
          >
            📊 Generate Excel Report
          </button>
        </div>
      </div>

      {/* Quick Report Buttons */}
      <div className="quick-reports-section">
        <h3>Quick Excel Reports</h3>
        <div className="quick-reports-grid">
          <button 
            className="quick-report-btn"
            onClick={() => generateQuickReport('class_performance')}
          >
            <div className="report-icon">📈</div>
            <div className="report-info">
              <div className="report-title">Class Performance</div>
              <div className="report-desc">Overall class metrics</div>
            </div>
          </button>
          <button 
            className="quick-report-btn"
            onClick={() => generateQuickReport('attendance_tracking')}
          >
            <div className="report-icon">👥</div>
            <div className="report-info">
              <div className="report-title">Attendance Tracking</div>
              <div className="report-desc">Detailed attendance analysis</div>
            </div>
          </button>
          <button 
            className="quick-report-btn"
            onClick={() => generateQuickReport('assignment_analysis')}
          >
            <div className="report-icon">📝</div>
            <div className="report-info">
              <div className="report-title">Assignment Analysis</div>
              <div className="report-desc">Assignment performance review</div>
            </div>
          </button>
        </div>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-number">{summary.totalClasses}</div>
          <div className="stat-label">Total Classes</div>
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
          <div className="stat-number">{summary.avgAssignmentScore}%</div>
          <div className="stat-label">Avg Assignment Score</div>
        </div>
      </div>

      <div className="table-container" style={{ marginTop: '2rem' }}>
        <h3 style={{ marginBottom: '1rem', color: '#1e3a8a' }}>Class Reports Summary</h3>
        <table className="data-table">
          <thead>
            <tr>
              <th>Class Name</th>
              <th>Course Code</th>
              <th>Course Name</th>
              <th>Lecturer</th>
              <th>Period</th>
              <th>Students</th>
              <th>Attendance</th>
              <th>Assignments</th>
              <th>Avg Score</th>
              <th>Status</th>
              <th>Submitted Date</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {reports.map(report => (
              <tr key={report.id}>
                <td>{report.class_name}</td>
                <td>{report.course_code}</td>
                <td>{report.course_name}</td>
                <td>{report.lecturer}</td>
                <td>{report.period}</td>
                <td>{report.total_students}</td>
                <td>{report.attendance_rate}%</td>
                <td>{report.assignments_submitted}/{report.total_students}</td>
                <td>{report.avg_assignment_score}%</td>
                <td>
                  <span 
                    className={`status ${report.status === 'Reviewed' ? 'present' : report.status === 'Submitted' ? 'warning' : 'absent'} clickable-status`}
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
            No class reports available.
          </div>
        )}
      </div>

      {/* Add Report Modal */}
      {showAddReportModal && (
        <div className="modal-overlay">
          <div className="modal-content" style={{ maxWidth: '800px' }}>
            <div className="modal-header">
              <h3>Add New Class Report</h3>
              <button 
                className="modal-close"
                onClick={() => setShowAddReportModal(false)}
              >
                ×
              </button>
            </div>
            <form onSubmit={handleSubmitNewReport}>
              <div className="modal-body">
                <div className="form-grid">
                  <div className="form-group">
                    <label>Class Name *</label>
                    <input
                      type="text"
                      name="class_name"
                      value={newReport.class_name}
                      onChange={handleNewReportChange}
                      required
                      placeholder="e.g., CS101-A"
                    />
                  </div>
                  <div className="form-group">
                    <label>Course Code *</label>
                    <input
                      type="text"
                      name="course_code"
                      value={newReport.course_code}
                      onChange={handleNewReportChange}
                      required
                      placeholder="e.g., CS101"
                    />
                  </div>
                  <div className="form-group">
                    <label>Course Name *</label>
                    <input
                      type="text"
                      name="course_name"
                      value={newReport.course_name}
                      onChange={handleNewReportChange}
                      required
                      placeholder="e.g., Introduction to Programming"
                    />
                  </div>
                  <div className="form-group">
                    <label>Lecturer *</label>
                    <input
                      type="text"
                      name="lecturer"
                      value={newReport.lecturer}
                      onChange={handleNewReportChange}
                      required
                      placeholder="e.g., Dr. Smith"
                    />
                  </div>
                  <div className="form-group">
                    <label>Period *</label>
                    <input
                      type="text"
                      name="period"
                      value={newReport.period}
                      onChange={handleNewReportChange}
                      required
                      placeholder="e.g., January 2024"
                      defaultValue={getCurrentPeriod()}
                    />
                  </div>
                  <div className="form-group">
                    <label>Total Students *</label>
                    <input
                      type="number"
                      name="total_students"
                      value={newReport.total_students}
                      onChange={handleNewReportChange}
                      required
                      min="1"
                    />
                  </div>
                  <div className="form-group">
                    <label>Attendance Rate (%) *</label>
                    <input
                      type="number"
                      name="attendance_rate"
                      value={newReport.attendance_rate}
                      onChange={handleNewReportChange}
                      required
                      min="0"
                      max="100"
                    />
                  </div>
                  <div className="form-group">
                    <label>Assignments Submitted *</label>
                    <input
                      type="number"
                      name="assignments_submitted"
                      value={newReport.assignments_submitted}
                      onChange={handleNewReportChange}
                      required
                      min="0"
                    />
                  </div>
                  <div className="form-group">
                    <label>Average Assignment Score (%) *</label>
                    <input
                      type="number"
                      name="avg_assignment_score"
                      value={newReport.avg_assignment_score}
                      onChange={handleNewReportChange}
                      required
                      min="0"
                      max="100"
                    />
                  </div>
                </div>

                <div className="activities-section">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                    <h4>Activities</h4>
                    <button 
                      type="button" 
                      className="btn btn-secondary"
                      onClick={addActivity}
                      style={{ padding: '0.5rem 1rem', fontSize: '0.875rem' }}
                    >
                      + Add Activity
                    </button>
                  </div>
                  
                  {newReport.activities.map((activity, index) => (
                    <div key={index} className="activity-form-group">
                      <div className="form-grid">
                        <div className="form-group">
                          <label>Activity Name</label>
                          <input
                            type="text"
                            value={activity.name}
                            onChange={(e) => handleActivityChange(index, 'name', e.target.value)}
                            placeholder="e.g., Midterm Exam"
                          />
                        </div>
                        <div className="form-group">
                          <label>Submissions</label>
                          <input
                            type="number"
                            value={activity.submissions}
                            onChange={(e) => handleActivityChange(index, 'submissions', e.target.value)}
                            min="0"
                          />
                        </div>
                        <div className="form-group">
                          <label>Average Score (%)</label>
                          <input
                            type="number"
                            value={activity.avg_score}
                            onChange={(e) => handleActivityChange(index, 'avg_score', e.target.value)}
                            min="0"
                            max="100"
                          />
                        </div>
                        <div className="form-group">
                          <label>Max Score</label>
                          <input
                            type="number"
                            value={activity.max_score}
                            onChange={(e) => handleActivityChange(index, 'max_score', e.target.value)}
                            min="0"
                          />
                        </div>
                      </div>
                      {newReport.activities.length > 1 && (
                        <button
                          type="button"
                          className="btn btn-secondary"
                          onClick={() => removeActivity(index)}
                          style={{ 
                            padding: '0.25rem 0.5rem', 
                            fontSize: '0.75rem',
                            background: '#ef4444',
                            color: 'white',
                            marginTop: '0.5rem'
                          }}
                        >
                          Remove
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
              <div className="modal-footer">
                <button 
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setShowAddReportModal(false)}
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  className="btn btn-primary"
                >
                  Submit Report
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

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
                  <label className="config-label">Classes to Include</label>
                  <div className="classes-options">
                    {['CS101-A', 'CS101-B', 'CS102-A'].map(className => (
                      <label key={className} className="checkbox-option">
                        <input
                          type="checkbox"
                          checked={reportConfig.classes.includes(className)}
                          onChange={() => handleClassToggle(className)}
                        />
                        <span>{className}</span>
                      </label>
                    ))}
                  </div>
                  <small className="helper-text">
                    Leave unchecked to include all classes
                  </small>
                </div>
              </div>

              <div className="report-preview">
                <h4>Report Preview</h4>
                <div className="preview-content">
                  <p><strong>Format:</strong> Excel (CSV)</p>
                  <p><strong>Type:</strong> {reportConfig.reportType.replace('_', ' ').toUpperCase()}</p>
                  <p><strong>Date Range:</strong> {reportConfig.dateRange.replace('_', ' ')}</p>
                  <p><strong>Classes:</strong> {reportConfig.classes.length === 0 ? 'All Classes' : reportConfig.classes.join(', ')}</p>
                  <p><strong>Records:</strong> {reports.filter(report => 
                    reportConfig.classes.length === 0 || reportConfig.classes.includes(report.class_name)
                  ).length} class reports</p>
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
              <h3>Review Details - {selectedReport?.class_name}</h3>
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
                  <strong>Course:</strong>
                  <span>{selectedReport?.course_name}</span>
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
              <h3>Report Details - {selectedReport.class_name}</h3>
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
                    <strong>Course Code:</strong>
                    <span>{selectedReport.course_code}</span>
                  </div>
                  <div className="summary-item">
                    <strong>Course Name:</strong>
                    <span>{selectedReport.course_name}</span>
                  </div>
                  <div className="summary-item">
                    <strong>Lecturer:</strong>
                    <span>{selectedReport.lecturer}</span>
                  </div>
                  <div className="summary-item">
                    <strong>Period:</strong>
                    <span>{selectedReport.period}</span>
                  </div>
                  <div className="summary-item">
                    <strong>Total Students:</strong>
                    <span>{selectedReport.total_students}</span>
                  </div>
                  <div className="summary-item">
                    <strong>Attendance Rate:</strong>
                    <span>{selectedReport.attendance_rate}%</span>
                  </div>
                  <div className="summary-item">
                    <strong>Assignments Submitted:</strong>
                    <span>{selectedReport.assignments_submitted}/{selectedReport.total_students}</span>
                  </div>
                  <div className="summary-item">
                    <strong>Average Score:</strong>
                    <span>{selectedReport.avg_assignment_score}%</span>
                  </div>
                  <div className="summary-item">
                    <strong>Status:</strong>
                    <span className={`status ${selectedReport.status === 'Reviewed' ? 'present' : selectedReport.status === 'Submitted' ? 'warning' : 'absent'}`}>
                      {selectedReport.status}
                    </span>
                  </div>
                  <div className="summary-item">
                    <strong>Submitted Date:</strong>
                    <span>{new Date(selectedReport.submitted_date).toLocaleDateString()}</span>
                  </div>
                </div>
              </div>

              <div className="activities-breakdown">
                <h4>Activity Breakdown</h4>
                <table className="details-table">
                  <thead>
                    <tr>
                      <th>Activity Name</th>
                      <th>Submissions</th>
                      <th>Average Score</th>
                      <th>Max Score</th>
                      <th>Submission Rate</th>
                    </tr>
                  </thead>
                  <tbody>
                    {selectedReport.activities?.map((activity, index) => (
                      <tr key={index}>
                        <td>{activity.name}</td>
                        <td>{activity.submissions}</td>
                        <td>{activity.avg_score}%</td>
                        <td>{activity.max_score}</td>
                        <td>{Math.round((activity.submissions / selectedReport.total_students) * 100)}%</td>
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

export default PRLReports;