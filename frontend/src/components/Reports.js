// components/Reports.js
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import { 
  fetchLecturerReports, 
  fetchLecturerClasses, 
  createReport, 
  updateReport, 
  deleteReport,
  checkUserPermissions 
} from '../utils/api';
import { debugAPI } from '../utils/debugHelper';
import Navigation from './Navigation';
import './Reports.css';

const Reports = () => {
  const [reports, setReports] = useState([]);
  const [classes, setClasses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingReport, setEditingReport] = useState(null);
  const [userPermissions, setUserPermissions] = useState({});
  const [submitLoading, setSubmitLoading] = useState(false);
  const [formData, setFormData] = useState({
    class_id: '',
    course_name: '',
    date_of_lecture: '',
    start_time: '',
    end_time: '',
    total_registered_students: '',
    actual_students_present: '',
    topics_covered: '',
    comments: ''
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
    checkPermissions();
    if (user.id) {
      fetchData();
    }
  }, [user.id]);

  const checkPermissions = async () => {
    const permissions = await checkUserPermissions();
    setUserPermissions(permissions);
    console.log('👤 User Permissions Check:', permissions);
  };

  const fetchData = async () => {
    try {
      setLoading(true);
      console.log('🔄 Fetching reports and classes for user:', user.id);
      
      const [reportsResponse, classesResponse] = await Promise.all([
        fetchLecturerReports(user.id),
        fetchLecturerClasses(user.id)
      ]);

      console.log('📋 Reports Response:', reportsResponse.data);
      console.log('🏫 Classes Response:', classesResponse.data);

      setReports(reportsResponse.data?.data || reportsResponse.data || []);
      setClasses(classesResponse.data?.data || classesResponse.data || []);
      
    } catch (error) {
      console.error('❌ Error fetching data:', error);
      if (error.response?.status === 403) {
        toast.error('You do not have permission to view reports. Please contact administrator.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const validateForm = () => {
    const errors = [];
    
    if (!formData.class_id) errors.push('Class is required');
    if (!formData.course_name) errors.push('Course name is required');
    if (!formData.date_of_lecture) errors.push('Date of lecture is required');
    if (!formData.start_time) errors.push('Start time is required');
    if (!formData.end_time) errors.push('End time is required');
    if (!formData.total_registered_students) errors.push('Total registered students is required');
    if (!formData.actual_students_present) errors.push('Actual students present is required');
    if (!formData.topics_covered) errors.push('Topics covered is required');
    
    // Validate numbers
    if (formData.total_registered_students && formData.total_registered_students < 1) {
      errors.push('Total registered students must be at least 1');
    }
    if (formData.actual_students_present && formData.actual_students_present < 0) {
      errors.push('Actual students present cannot be negative');
    }
    if (formData.actual_students_present > formData.total_registered_students) {
      errors.push('Actual students present cannot exceed total registered students');
    }
    
    return errors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validate form
    const errors = validateForm();
    if (errors.length > 0) {
      errors.forEach(error => toast.error(error));
      return;
    }

    setSubmitLoading(true);
    
    try {
      debugAPI.logRequest(
        editingReport ? 'PUT' : 'POST', 
        editingReport ? `/reports/${editingReport.id}` : '/reports', 
        formData
      );

      debugAPI.checkUserSession();

      // Prepare the data exactly as backend expects
      const reportData = {
        class_id: parseInt(formData.class_id),
        course_name: formData.course_name.trim(),
        date_of_lecture: formData.date_of_lecture,
        start_time: formData.start_time,
        end_time: formData.end_time,
        total_registered_students: parseInt(formData.total_registered_students),
        actual_students_present: parseInt(formData.actual_students_present),
        topics_covered: formData.topics_covered.trim(),
        comments: formData.comments?.trim() || '',
        lecturer_id: parseInt(user.id) // Make sure this is included
      };

      console.log('📤 Final Report Data Being Sent:', reportData);

      let response;
      if (editingReport) {
        response = await updateReport(editingReport.id, reportData);
      } else {
        response = await createReport(reportData);
      }

      debugAPI.logResponse(
        editingReport ? 'PUT' : 'POST',
        editingReport ? `/reports/${editingReport.id}` : '/reports',
        response
      );

      toast.success(editingReport ? 'Report updated successfully!' : 'Report created successfully!');
      
      setShowForm(false);
      setEditingReport(null);
      resetForm();
      fetchData(); // Refresh the list
      
    } catch (error) {
      debugAPI.logError(
        editingReport ? 'PUT' : 'POST',
        editingReport ? `/reports/${editingReport.id}` : '/reports',
        error
      );
      
      // Enhanced error message
      const errorData = error.response?.data;
      if (errorData) {
        if (errorData.errors && Array.isArray(errorData.errors)) {
          errorData.errors.forEach(err => {
            toast.error(`${err.path || 'Field'} ${err.msg || err.message}`);
          });
        } else if (errorData.message) {
          toast.error(errorData.message);
        } else {
          toast.error(`Failed to save report: ${error.response?.status} ${error.response?.statusText}`);
        }
      } else {
        toast.error('Failed to save report. Please check your connection and try again.');
      }
    } finally {
      setSubmitLoading(false);
    }
  };

  const resetForm = () => {
    setFormData({
      class_id: '',
      course_name: '',
      date_of_lecture: '',
      start_time: '',
      end_time: '',
      total_registered_students: '',
      actual_students_present: '',
      topics_covered: '',
      comments: ''
    });
  };

  const handleEdit = (report) => {
    console.log('✏️ Editing report:', report);
    setEditingReport(report);
    setFormData({
      class_id: report.class_id?.toString() || '',
      course_name: report.course_name || '',
      date_of_lecture: report.date_of_lecture ? 
        (report.date_of_lecture.split('T')[0] || report.date_of_lecture) : '',
      start_time: report.start_time || '',
      end_time: report.end_time || '',
      total_registered_students: report.total_registered_students?.toString() || '',
      actual_students_present: report.actual_students_present?.toString() || '',
      topics_covered: report.topics_covered || '',
      comments: report.comments || ''
    });
    setShowForm(true);
  };

  const handleDelete = async (reportId) => {
    if (window.confirm('Are you sure you want to delete this report?')) {
      try {
        await deleteReport(reportId);
        toast.success('Report deleted successfully');
        fetchData();
      } catch (error) {
        console.error('Error deleting report:', error);
        toast.error('Failed to delete report');
      }
    }
  };

  const cancelForm = () => {
    setShowForm(false);
    setEditingReport(null);
    resetForm();
  };

  // Test function to check what happens with minimal data
  const testMinimalReport = async () => {
    const testData = {
      class_id: classes[0]?.id || 1,
      course_name: "Test Course",
      date_of_lecture: new Date().toISOString().split('T')[0],
      start_time: "09:00",
      end_time: "10:00",
      total_registered_students: 30,
      actual_students_present: 25,
      topics_covered: "Test topics",
      lecturer_id: user.id
    };

    try {
      console.log('🧪 Testing with minimal data:', testData);
      const response = await createReport(testData);
      console.log('✅ Test successful:', response.data);
      toast.success('Test report created successfully!');
      fetchData();
    } catch (error) {
      console.error('❌ Test failed:', error.response?.data);
      toast.error('Test failed: ' + (error.response?.data?.message || 'Unknown error'));
    }
  };

  if (loading) {
    return (
      <div className="app-container">
        <Navigation user={user} />
        <main className="main-content">
          <div className="loading">Loading reports...</div>
        </main>
      </div>
    );
  }

  return (
    <div className="app-container">
      <Navigation user={user} />
      
      <main className="main-content">
        <div className="reports-container">
          <div className="reports-header">
            <h1>Attendance Reports</h1>
            <div className="header-actions">
              <button 
                className="btn-primary"
                onClick={() => setShowForm(true)}
                disabled={!userPermissions.hasToken}
              >
                + New Report
              </button>
              <button 
                className="btn-secondary"
                onClick={fetchData}
              >
                Refresh
              </button>
              {/* Temporary test button - remove in production */}
              <button 
                className="btn-test"
                onClick={testMinimalReport}
                style={{background: '#9b59b6'}}
                disabled={!classes.length}
              >
                Test Save
              </button>
            </div>
          </div>

          {/* Enhanced Debug Info */}
          <div className="debug-info" style={{ 
            background: '#f8f9fa', 
            padding: '15px', 
            marginBottom: '20px', 
            borderRadius: '5px',
            fontSize: '12px',
            border: '1px solid #ddd',
            fontFamily: 'monospace'
          }}>
            <strong>🔧 Debug Information:</strong>
            <div>User ID: {user.id}</div>
            <div>Token: {userPermissions.hasToken ? '✅ Present' : '❌ Missing'}</div>
            <div>Reports Count: {reports.length}</div>
            <div>Classes Count: {classes.length}</div>
            <div>Classes: {classes.map(c => c.id).join(', ') || 'None'}</div>
            <div>Last Updated: {new Date().toLocaleTimeString()}</div>
          </div>

          {/* Report Form */}
          {showForm && (
            <div className="report-form-overlay">
              <div className="report-form">
                <h2>{editingReport ? 'Edit Report' : 'Create New Report'}</h2>
                
                <div style={{background: '#fff3cd', padding: '10px', borderRadius: '5px', marginBottom: '15px', fontSize: '14px'}}>
                  <strong>💡 Form Data Preview:</strong>
                  <pre style={{margin: '5px 0', fontSize: '12px'}}>
                    {JSON.stringify(formData, null, 2)}
                  </pre>
                </div>
                
                <form onSubmit={handleSubmit}>
                  <div className="form-grid">
                    <div className="form-group">
                      <label>Class *</label>
                      <select
                        name="class_id"
                        value={formData.class_id}
                        onChange={handleInputChange}
                        required
                      >
                        <option value="">Select Class</option>
                        {classes.map(cls => (
                          <option key={cls.id} value={cls.id}>
                            {cls.class_name} - {cls.course_name} (ID: {cls.id})
                          </option>
                        ))}
                      </select>
                      {classes.length === 0 && (
                        <small style={{color: '#e74c3c'}}>
                          No classes available. Please create classes first.
                        </small>
                      )}
                    </div>

                    <div className="form-group">
                      <label>Course Name *</label>
                      <input
                        type="text"
                        name="course_name"
                        value={formData.course_name}
                        onChange={handleInputChange}
                        required
                        placeholder="Enter course name"
                      />
                    </div>

                    <div className="form-group">
                      <label>Date of Lecture *</label>
                      <input
                        type="date"
                        name="date_of_lecture"
                        value={formData.date_of_lecture}
                        onChange={handleInputChange}
                        required
                      />
                    </div>

                    <div className="form-group">
                      <label>Start Time *</label>
                      <input
                        type="time"
                        name="start_time"
                        value={formData.start_time}
                        onChange={handleInputChange}
                        required
                      />
                    </div>

                    <div className="form-group">
                      <label>End Time *</label>
                      <input
                        type="time"
                        name="end_time"
                        value={formData.end_time}
                        onChange={handleInputChange}
                        required
                      />
                    </div>

                    <div className="form-group">
                      <label>Total Registered Students *</label>
                      <input
                        type="number"
                        name="total_registered_students"
                        value={formData.total_registered_students}
                        onChange={handleInputChange}
                        required
                        min="1"
                        placeholder="Total students registered"
                      />
                    </div>

                    <div className="form-group">
                      <label>Actual Students Present *</label>
                      <input
                        type="number"
                        name="actual_students_present"
                        value={formData.actual_students_present}
                        onChange={handleInputChange}
                        required
                        min="0"
                        placeholder="Number of students present"
                      />
                    </div>
                  </div>

                  <div className="form-group">
                    <label>Topics Covered *</label>
                    <textarea
                      name="topics_covered"
                      value={formData.topics_covered}
                      onChange={handleInputChange}
                      rows="3"
                      required
                      placeholder="Describe the topics covered in this lecture"
                    />
                  </div>

                  <div className="form-group">
                    <label>Comments</label>
                    <textarea
                      name="comments"
                      value={formData.comments}
                      onChange={handleInputChange}
                      rows="3"
                      placeholder="Any additional comments or notes"
                    />
                  </div>

                  <div className="form-actions">
                    <button type="button" onClick={cancelForm} className="btn-secondary" disabled={submitLoading}>
                      Cancel
                    </button>
                    <button type="submit" className="btn-primary" disabled={submitLoading}>
                      {submitLoading ? 'Saving...' : (editingReport ? 'Update Report' : 'Create Report')}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}

          {/* Reports List */}
          <div className="reports-list">
            {reports.length > 0 ? (
              reports.map(report => (
                <div key={report.id} className="report-card">
                  <div className="report-header">
                    <h3>{report.course_name}</h3>
                    <div className="report-actions">
                      <button 
                        onClick={() => handleEdit(report)}
                        className="btn-edit"
                      >
                        Edit
                      </button>
                      <button 
                        onClick={() => handleDelete(report.id)}
                        className="btn-delete"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                  
                  <div className="report-details">
                    <p><strong>Class:</strong> {report.class_name} (ID: {report.class_id})</p>
                    <p><strong>Date:</strong> {new Date(report.date_of_lecture).toLocaleDateString()}</p>
                    <p><strong>Time:</strong> {report.start_time} - {report.end_time}</p>
                    <p><strong>Attendance:</strong> {report.actual_students_present}/{report.total_registered_students} 
                      ({Math.round((report.actual_students_present / report.total_registered_students) * 100)}%)
                    </p>
                    <p><strong>Topics:</strong> {report.topics_covered}</p>
                    {report.comments && <p><strong>Comments:</strong> {report.comments}</p>}
                  </div>
                </div>
              ))
            ) : (
              <div className="empty-state">
                <p>No reports found. {userPermissions.hasToken ? 'Create your first report to get started.' : 'Please login to create reports.'}</p>
                {!userPermissions.hasToken && (
                  <Link to="/login" className="btn-primary" style={{marginTop: '10px', display: 'inline-block'}}>
                    Login
                  </Link>
                )}
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
};

export default Reports;