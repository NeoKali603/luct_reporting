import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import api, { triggerDashboardRefresh } from '../../utils/api';
import ReportForm from '../../components/ReportForm';
import './LecturerReports.css';

const LecturerReports = () => {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showReportForm, setShowReportForm] = useState(false);
  const [editingReport, setEditingReport] = useState(null);
  const [user, setUser] = useState(null);
  const [filter, setFilter] = useState('all');
  const [hasFetched, setHasFetched] = useState(false);
  const [generatedReport, setGeneratedReport] = useState(null);
  const [showGeneratedReport, setShowGeneratedReport] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const getUserData = () => {
      try {
        const userData = localStorage.getItem('user');
        const token = localStorage.getItem('token');
        
        if (!token || !userData) {
          toast.error('Please log in to access reports');
          navigate('/login');
          return null;
        }
        
        const parsedUser = JSON.parse(userData);
        
        if (!parsedUser) {
          toast.error('Invalid user data');
          navigate('/login');
          return null;
        }
        
        return parsedUser;
      } catch (error) {
        console.error('Error parsing user data:', error);
        toast.error('Error loading user data');
        navigate('/login');
        return null;
      }
    };

    const userData = getUserData();
    if (userData) {
      setUser(userData);
    }
  }, [navigate]);

  useEffect(() => {
    if (user && !hasFetched) {
      fetchReports();
      setHasFetched(true);
    }
  }, [user, hasFetched]);

  const fetchReports = async () => {
    try {
      setLoading(true);
      console.log('Fetching reports for user:', user);
      
      let response;
      
      try {
        if (user.id) {
          response = await api.get(`/reports/lecturer/${user.id}`);
          console.log('Lecturer-specific endpoint successful');
        } else {
          throw new Error('No user ID available');
        }
      } catch (lecturerError) {
        console.log('Lecturer endpoint failed, trying general endpoint:', lecturerError.message);
        response = await api.get('/reports');
      }
      
      if (response.data && response.data.success) {
        setReports(response.data.data || []);
        console.log('Reports loaded successfully:', response.data.data?.length || 0);
        return;
      } else {
        throw new Error(response.data?.message || 'Invalid response format');
      }
      
    } catch (error) {
      console.error('Error fetching reports:', error);
      
      if (error.response?.status === 401) {
        toast.error('Session expired. Please log in again.');
        navigate('/login');
        return;
      } else if (error.response?.status === 403) {
        console.log('Access forbidden, using mock data');
      } else {
        toast.error('Failed to fetch reports from server. Using demo data.');
      }
      
      useMockData();
    } finally {
      setLoading(false);
    }
  };

  const useMockData = () => {
    console.log('Using mock reports data');
    const mockReports = [
      {
        id: 1,
        date_of_lecture: '2024-01-15',
        course_name: 'Mathematics 101',
        class_name: 'MATH101-A',
        actual_students_present: 35,
        total_registered_students: 45,
        topic_taught: 'Introduction to Calculus',
        attendance_rate: 77.8
      },
      {
        id: 2,
        date_of_lecture: '2024-01-16',
        course_name: 'Computer Science Fundamentals',
        class_name: 'CS101-B',
        actual_students_present: 30,
        total_registered_students: 38,
        topic_taught: 'Data Structures and Algorithms',
        attendance_rate: 78.9
      }
    ];
    
    setReports(mockReports);
  };

  // FIXED: This function now properly adds the new report to the state
  const handleReportSubmit = (newReportData) => {
    try {
      console.log('📝 Handling report submit with data:', newReportData);

      if (editingReport) {
        // Update existing report
        const updatedReports = reports.map(report => 
          report.id === editingReport.id ? { ...newReportData, id: editingReport.id } : report
        );
        setReports(updatedReports);
        toast.success('Report updated successfully!');
      } else {
        // Create new report - add to the beginning of the list
        const reportToAdd = {
          ...newReportData,
          id: newReportData.id || Math.max(0, ...reports.map(r => r.id)) + 1,
          // Ensure all required fields are present
          date_of_lecture: newReportData.date_of_lecture || new Date().toISOString().split('T')[0],
          course_name: newReportData.course_name || 'Unnamed Course',
          class_name: newReportData.class_name || 'Unnamed Class',
          topic_taught: newReportData.topic_taught || 'No topic specified',
          actual_students_present: parseInt(newReportData.actual_students_present) || 0,
          total_registered_students: parseInt(newReportData.total_registered_students) || 0,
          attendance_rate: parseFloat(newReportData.attendance_rate) || 0
        };

        console.log('➕ Adding new report:', reportToAdd);
        setReports(prev => [reportToAdd, ...prev]);
        toast.success('Report created successfully!');
      }
      
      // Refresh dashboard and close form
      triggerDashboardRefresh();
      setShowReportForm(false);
      setEditingReport(null);
      
    } catch (error) {
      console.error('❌ Error handling report submission:', error);
      toast.error('Failed to save report changes');
    }
  };

  const handleEditReport = (report) => {
    setEditingReport(report);
    setShowReportForm(true);
  };

  const handleDeleteReport = async (reportId) => {
    if (!window.confirm('Are you sure you want to delete this report?')) {
      return;
    }

    try {
      const updatedReports = reports.filter(report => report.id !== reportId);
      setReports(updatedReports);
      
      try {
        await api.delete(`/reports/${reportId}`);
        console.log('Report deleted via API');
      } catch (apiError) {
        console.log('API delete failed, using local data only');
      }
      
      triggerDashboardRefresh();
      toast.success('Report deleted successfully!');
      
    } catch (error) {
      console.error('Error deleting report:', error);
      toast.error('Failed to delete report');
    }
  };

  const handleCancel = () => {
    setShowReportForm(false);
    setEditingReport(null);
  };

  // Generate comprehensive report
  const generateReport = () => {
    if (reports.length === 0) {
      toast.error('No reports available to generate');
      return;
    }

    const reportData = {
      generatedDate: new Date().toLocaleDateString(),
      totalReports: reports.length,
      totalStudentsPresent: reports.reduce((sum, report) => sum + (report.actual_students_present || 0), 0),
      totalRegisteredStudents: reports.reduce((sum, report) => sum + (report.total_registered_students || 0), 0),
      averageAttendanceRate: (reports.reduce((sum, report) => sum + (report.attendance_rate || 0), 0) / reports.length).toFixed(2),
      courses: [...new Set(reports.map(report => report.course_name))],
      classes: [...new Set(reports.map(report => report.class_name))],
      reportsByCourse: reports.reduce((acc, report) => {
        const course = report.course_name || 'Unknown Course';
        if (!acc[course]) acc[course] = [];
        acc[course].push(report);
        return acc;
      }, {}),
      summary: reports.map(report => ({
        date: report.date_of_lecture,
        course: report.course_name,
        class: report.class_name,
        present: report.actual_students_present,
        total: report.total_registered_students,
        attendanceRate: report.attendance_rate,
        topic: report.topic_taught
      }))
    };

    setGeneratedReport(reportData);
    setShowGeneratedReport(true);
    toast.success('Report generated successfully!');
  };

  // Export to Excel function
  const exportToExcel = () => {
    if (!generatedReport) {
      toast.error('No report to export');
      return;
    }

    try {
      let csvContent = "data:text/csv;charset=utf-8,";
      
      csvContent += "Lecture Attendance Report\r\n";
      csvContent += `Generated on: ${generatedReport.generatedDate}\r\n`;
      csvContent += `Total Reports: ${generatedReport.totalReports}\r\n`;
      csvContent += `Total Students Present: ${generatedReport.totalStudentsPresent}\r\n`;
      csvContent += `Total Registered Students: ${generatedReport.totalRegisteredStudents}\r\n`;
      csvContent += `Average Attendance Rate: ${generatedReport.averageAttendanceRate}%\r\n\r\n`;
      
      csvContent += "Detailed Report Data\r\n";
      csvContent += "Date,Course,Class,Students Present,Total Students,Attendance Rate,Topic Taught\r\n";
      
      generatedReport.summary.forEach(report => {
        const row = [
          report.date,
          `"${report.course}"`,
          `"${report.class}"`,
          report.present,
          report.total,
          `${report.attendanceRate}%`,
          `"${report.topic}"`
        ].join(',');
        csvContent += row + "\r\n";
      });
      
      csvContent += "\r\nCourse-wise Summary\r\n";
      csvContent += "Course,Number of Reports,Total Students Present,Average Attendance Rate\r\n";
      
      Object.entries(generatedReport.reportsByCourse).forEach(([course, courseReports]) => {
        const totalPresent = courseReports.reduce((sum, r) => sum + (r.actual_students_present || 0), 0);
        const avgAttendance = (courseReports.reduce((sum, r) => sum + (r.attendance_rate || 0), 0) / courseReports.length).toFixed(2);
        
        const row = [
          `"${course}"`,
          courseReports.length,
          totalPresent,
          `${avgAttendance}%`
        ].join(',');
        csvContent += row + "\r\n";
      });

      const encodedUri = encodeURI(csvContent);
      const link = document.createElement("a");
      link.setAttribute("href", encodedUri);
      link.setAttribute("download", `lecture_report_${new Date().toISOString().split('T')[0]}.csv`);
      document.body.appendChild(link);
      
      link.click();
      document.body.removeChild(link);
      
      toast.success('Report exported to Excel successfully!');
    } catch (error) {
      console.error('Error exporting to Excel:', error);
      toast.error('Failed to export report');
    }
  };

  // Early return if no user
  if (!user) {
    return <div className="loading">Loading user data...</div>;
  }

  const filteredReports = reports.filter(report => {
    if (filter === 'thisWeek') {
      try {
        const reportDate = new Date(report.date_of_lecture);
        const oneWeekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
        return reportDate > oneWeekAgo;
      } catch (e) {
        return false;
      }
    }
    return true;
  });

  if (showReportForm) {
    return (
      <div className="lecturer-reports">
        <ReportForm
          reportData={editingReport}
          onReportSubmit={handleReportSubmit} // This passes the data back to parent
          onCancel={handleCancel}
        />
      </div>
    );
  }

  return (
    <div className="lecturer-reports">
      <div className="reports-header">
        <div className="header-content">
          <h1>My Reports</h1>
          <p>Manage your lecture reports and attendance records</p>
          <div className="api-status">
            <small>🔄 Using local data - API connection limited</small>
          </div>
        </div>
        <div className="header-actions">
          <button
            className="btn btn-primary"
            onClick={() => setShowReportForm(true)}
          >
            + Create New Report
          </button>
          <button
            className="btn btn-secondary"
            onClick={generateReport}
            disabled={reports.length === 0}
          >
            📊 Generate Report
          </button>
        </div>
      </div>

      {/* Generated Report Display */}
      {showGeneratedReport && generatedReport && (
        <div className="generated-report">
          <div className="report-header">
            <h2>📈 Generated Attendance Report</h2>
            <button 
              className="btn btn-success"
              onClick={exportToExcel}
            >
              📥 Export to Excel
            </button>
          </div>
          
          <div className="report-summary">
            <div className="summary-cards">
              <div className="summary-card">
                <h3>Total Reports</h3>
                <p>{generatedReport.totalReports}</p>
              </div>
              <div className="summary-card">
                <h3>Students Present</h3>
                <p>{generatedReport.totalStudentsPresent}</p>
              </div>
              <div className="summary-card">
                <h3>Registered Students</h3>
                <p>{generatedReport.totalRegisteredStudents}</p>
              </div>
              <div className="summary-card">
                <h3>Avg Attendance</h3>
                <p>{generatedReport.averageAttendanceRate}%</p>
              </div>
            </div>

            <div className="report-details">
              <h4>Course-wise Summary</h4>
              <div className="course-summary">
                {Object.entries(generatedReport.reportsByCourse).map(([course, courseReports]) => {
                  const totalPresent = courseReports.reduce((sum, r) => sum + (r.actual_students_present || 0), 0);
                  const avgAttendance = (courseReports.reduce((sum, r) => sum + (r.attendance_rate || 0), 0) / courseReports.length).toFixed(2);
                  
                  return (
                    <div key={course} className="course-item">
                      <strong>{course}</strong>
                      <span>Reports: {courseReports.length}</span>
                      <span>Present: {totalPresent}</span>
                      <span>Avg: {avgAttendance}%</span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Reports Table */}
      <div className="reports-stats">
        <div className="stat-card">
          <h3>Total Reports</h3>
          <p>{reports.length}</p>
        </div>
        <div className="stat-card">
          <h3>This Week</h3>
          <p>{reports.filter(r => {
            const reportDate = new Date(r.date_of_lecture);
            const oneWeekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
            return reportDate > oneWeekAgo;
          }).length}</p>
        </div>
        <div className="stat-card">
          <h3>Avg Attendance</h3>
          <p>{reports.length > 0 ? (reports.reduce((sum, r) => sum + (r.attendance_rate || 0), 0) / reports.length).toFixed(1) : 0}%</p>
        </div>
      </div>

      <div className="filter-controls">
        <button 
          className={`filter-btn ${filter === 'all' ? 'active' : ''}`}
          onClick={() => setFilter('all')}
        >
          All Reports
        </button>
        <button 
          className={`filter-btn ${filter === 'thisWeek' ? 'active' : ''}`}
          onClick={() => setFilter('thisWeek')}
        >
          This Week
        </button>
      </div>

      {loading ? (
        <div className="loading">Loading reports...</div>
      ) : (
        <div className="reports-table-container">
          {filteredReports.length === 0 ? (
            <div className="no-reports">
              <p>No reports found. Create your first report!</p>
            </div>
          ) : (
            <table className="reports-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Course</th>
                  <th>Class</th>
                  <th>Students Present</th>
                  <th>Total Students</th>
                  <th>Attendance Rate</th>
                  <th>Topic</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredReports.map((report) => (
                  <tr key={report.id}>
                    <td>{report.date_of_lecture}</td>
                    <td>{report.course_name}</td>
                    <td>{report.class_name}</td>
                    <td>{report.actual_students_present}</td>
                    <td>{report.total_registered_students}</td>
                    <td>
                      <span className={`attendance-badge ${
                        report.attendance_rate >= 80 ? 'high' : 
                        report.attendance_rate >= 60 ? 'medium' : 'low'
                      }`}>
                        {report.attendance_rate}%
                      </span>
                    </td>
                    <td className="topic-cell">{report.topic_taught}</td>
                    <td>
                      <div className="action-buttons">
                        <button 
                          className="btn-edit"
                          onClick={() => handleEditReport(report)}
                        >
                          Edit
                        </button>
                        <button 
                          className="btn-delete"
                          onClick={() => handleDeleteReport(report.id)}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}
    </div>
  );
};

export default LecturerReports;