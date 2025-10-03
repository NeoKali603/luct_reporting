import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import api from '../utils/api';
import ReportForm from '../components/ReportForm';
import './LecturerDashboard.css';

const LecturerDashboard = () => {
  const [reports, setReports] = useState([]);
  const [classes, setClasses] = useState([]);
  const [showReportForm, setShowReportForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [stats, setStats] = useState({
    totalReports: 0,
    thisWeekReports: 0,
    totalClasses: 0,
    averageAttendance: 0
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

  // Event listeners for refresh
  useEffect(() => {
    const handleRefreshEvent = () => {
      console.log('📊 Dashboard: Refresh event received');
      fetchDashboardData();
    };

    window.addEventListener('dashboardRefresh', handleRefreshEvent);
    window.addEventListener('lectureDataUpdated', handleRefreshEvent);

    return () => {
      window.removeEventListener('dashboardRefresh', handleRefreshEvent);
      window.removeEventListener('lectureDataUpdated', handleRefreshEvent);
    };
  }, []);

  useEffect(() => {
    if (user.username || user.id) {
      fetchDashboardData();
    } else {
      setLoading(false);
    }
  }, [user.username, user.id]);

  useEffect(() => {
    calculateStats();
  }, [reports, classes]);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      setIsRefreshing(true);
      
      console.log('🔄 Fetching dashboard data for user:', user);

      // ✅ IMPROVED: Try to get data from localStorage first (user's actual data)
      const savedReports = localStorage.getItem('userReports');
      const savedClasses = localStorage.getItem('userClasses');

      if (savedReports) {
        try {
          const parsedReports = JSON.parse(savedReports);
          setReports(parsedReports);
          console.log('✅ Loaded reports from localStorage:', parsedReports.length);
        } catch (e) {
          console.error('Error parsing saved reports:', e);
        }
      }

      if (savedClasses) {
        try {
          const parsedClasses = JSON.parse(savedClasses);
          setClasses(parsedClasses);
          console.log('✅ Loaded classes from localStorage:', parsedClasses.length);
        } catch (e) {
          console.error('Error parsing saved classes:', e);
        }
      }

      // ✅ IMPROVED: Only use API if no data in localStorage
      if (!savedReports || !savedClasses) {
        const [reportsResult, classesResult] = await Promise.allSettled([
          user.id ? api.get(`/reports/lecturer/${user.id}`).catch(() => api.get('/reports')) : api.get('/reports'),
          user.id ? api.get(`/classes/lecturer/${user.id}`).catch(() => api.get('/classes')) : api.get('/classes')
        ]);

        console.log('📊 API Results:', { reportsResult, classesResult });

        // Handle reports response
        if (reportsResult.status === 'fulfilled' && reportsResult.value.data.success) {
          const apiReports = reportsResult.value.data.data || [];
          setReports(apiReports);
          // Save to localStorage for persistence
          localStorage.setItem('userReports', JSON.stringify(apiReports));
          console.log('✅ Reports loaded from API:', apiReports.length);
        }

        // Handle classes response  
        if (classesResult.status === 'fulfilled' && classesResult.value.data.success) {
          const apiClasses = classesResult.value.data.data || [];
          setClasses(apiClasses);
          // Save to localStorage for persistence
          localStorage.setItem('userClasses', JSON.stringify(apiClasses));
          console.log('✅ Classes loaded from API:', apiClasses.length);
        }

        // If both API calls failed and no localStorage data, use mock data
        if ((reportsResult.status === 'rejected' && classesResult.status === 'rejected') &&
            (!savedReports && !savedClasses)) {
          useMockData();
        }
      }

    } catch (error) {
      console.error('❌ Error in fetchDashboardData:', error);
      // Only use mock data if no data exists
      const savedReports = localStorage.getItem('userReports');
      const savedClasses = localStorage.getItem('userClasses');
      if (!savedReports && !savedClasses) {
        useMockData();
      }
    } finally {
      setLoading(false);
      setIsRefreshing(false);
    }
  };

  const useMockData = () => {
    console.log('🔄 Using initial mock data for dashboard');
    
    const mockReports = [
      {
        id: 1,
        date_of_lecture: '2024-01-15',
        course_name: 'Mathematics 101',
        class_name: 'MATH101-A',
        actual_students_present: 35,
        total_registered_students: 45,
        topic_taught: 'Introduction to Calculus'
      },
      {
        id: 2,
        date_of_lecture: '2024-01-16',
        course_name: 'Computer Science Fundamentals',
        class_name: 'CS101-B',
        actual_students_present: 30,
        total_registered_students: 38,
        topic_taught: 'Data Structures and Algorithms'
      }
    ];

    const mockClasses = [
      {
        id: 1,
        name: 'Mathematics 101',
        code: 'MATH101',
        schedule: 'Mon 10:00 AM',
        students: 45,
        room: 'Room 101'
      },
      {
        id: 2,
        name: 'Computer Science Fundamentals',
        code: 'CS101',
        schedule: 'Tue 2:00 PM',
        students: 38,
        room: 'Lab 201'
      }
    ];

    setReports(mockReports);
    setClasses(mockClasses);
    
    // Save to localStorage
    localStorage.setItem('userReports', JSON.stringify(mockReports));
    localStorage.setItem('userClasses', JSON.stringify(mockClasses));
    
    // Only show info toast if we're completely falling back to mock data
    if (reports.length === 0 && classes.length === 0) {
      toast.info('Using demo data. Create reports and classes to see them here.');
    }
  };

  const calculateStats = () => {
    // ✅ IMPROVED: Always use current reports and classes data
    const totalReports = reports.length;
    
    const thisWeekReports = reports.filter(report => {
      if (!report.date_of_lecture) return false;
      try {
        const reportDate = new Date(report.date_of_lecture);
        const oneWeekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
        return reportDate > oneWeekAgo;
      } catch (e) {
        return false;
      }
    }).length;

    const totalClasses = classes.length;

    // ✅ IMPROVED: More accurate average attendance calculation
    let averageAttendance = 0;
    if (reports.length > 0) {
      const validReports = reports.filter(report => 
        report.actual_students_present && report.total_registered_students && report.total_registered_students > 0
      );
      
      if (validReports.length > 0) {
        const totalAttendanceRate = validReports.reduce((acc, report) => {
          return acc + (report.actual_students_present / report.total_registered_students);
        }, 0);
        averageAttendance = (totalAttendanceRate / validReports.length) * 100;
      }
    }

    setStats({
      totalReports,
      thisWeekReports,
      totalClasses,
      averageAttendance: Math.round(averageAttendance)
    });
  };

  const handleReportSubmit = () => {
    setShowReportForm(false);
    // ✅ IMPROVED: Refresh data to show newly created report immediately
    fetchDashboardData();
    toast.success('Report submitted successfully!');
  };

  const handleCancelReport = () => {
    setShowReportForm(false);
  };

  const handleManualRefresh = () => {
    fetchDashboardData();
  };

  if (loading) {
    return (
      <div className="dashboard-container">
        <div className="loading">
          <div>Loading dashboard...</div>
          {isRefreshing && <div className="loading-spinner">🔄 Refreshing...</div>}
        </div>
      </div>
    );
  }

  if (showReportForm) {
    return (
      <div className="dashboard-container">
        <ReportForm 
          onReportSubmit={handleReportSubmit}
          onCancel={handleCancelReport}
        />
      </div>
    );
  }

  return (
    <div className="dashboard-container">
      <div className="dashboard-header">
        <div className="header-content">
          <h1 className="dashboard-title">Lecturer Dashboard</h1>
          <p className="dashboard-subtitle">
            Welcome, {user.name || user.username || 'Lecturer'}! Manage your classes, reports, and track student attendance.
          </p>
        </div>
        <div className="header-actions">
          <button 
            className="btn btn-primary new-report-btn"
            onClick={() => setShowReportForm(true)}
          >
            + Submit New Report
          </button>
          <button 
            className="btn btn-secondary refresh-btn"
            onClick={handleManualRefresh}
            disabled={isRefreshing}
            title="Refresh dashboard data"
          >
            {isRefreshing ? '🔄 Refreshing...' : '🔄 Refresh'}
          </button>
        </div>
      </div>

      {/* Stats Grid - Now shows ACTUAL data from pages */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon">📚</div>
          <div className="stat-content">
            <div className="stat-number">{stats.totalClasses}</div>
            <div className="stat-label">Total Classes</div>
            <small>From your classes page</small>
          </div>
        </div>
        
        <div className="stat-card">
          <div className="stat-icon">📝</div>
          <div className="stat-content">
            <div className="stat-number">{stats.totalReports}</div>
            <div className="stat-label">Total Reports</div>
            <small>From your reports page</small>
          </div>
        </div>
        
        <div className="stat-card">
          <div className="stat-icon">📅</div>
          <div className="stat-content">
            <div className="stat-number">{stats.thisWeekReports}</div>
            <div className="stat-label">This Week</div>
            <small>Recent reports</small>
          </div>
        </div>
        
        <div className="stat-card">
          <div className="stat-icon">👥</div>
          <div className="stat-content">
            <div className="stat-number">{stats.averageAttendance}%</div>
            <div className="stat-label">Avg Attendance</div>
            <small>Across all reports</small>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="features-grid">
        <Link to="/lecturer/classes" className="feature-card-link">
          <div className="feature-card">
            <div className="feature-icon">📚</div>
            <h3 className="feature-title">My Classes</h3>
            <p className="feature-description">
              View and manage all your assigned classes and courses
            </p>
            <div className="feature-badge">{classes.length} classes</div>
          </div>
        </Link>

        <Link to="/lecturer/reports" className="feature-card-link">
          <div className="feature-card">
            <div className="feature-icon">📊</div>
            <h3 className="feature-title">Reports</h3>
            <p className="feature-description">
              Create and manage attendance and lecture reports
            </p>
            <div className="feature-badge">{reports.length} reports</div>
          </div>
        </Link>

        <Link to="/lecturer/monitoring" className="feature-card-link">
          <div className="feature-card">
            <div className="feature-icon">👀</div>
            <h3 className="feature-title">Monitoring</h3>
            <p className="feature-description">
              Monitor student attendance and performance trends
            </p>
          </div>
        </Link>

        <Link to="/lecturer/rating" className="feature-card-link">
          <div className="feature-card">
            <div className="feature-icon">⭐</div>
            <h3 className="feature-title">Rating & Feedback</h3>
            <p className="feature-description">
              View student ratings and feedback for your lectures
            </p>
          </div>
        </Link>
      </div>

      {/* Recent Reports - Shows ACTUAL user reports */}
      <div className="recent-section">
        <div className="section-header">
          <h2>Recent Reports</h2>
          <div className="section-info">
            <span>Showing your {reports.length} reports</span>
            <Link to="/lecturer/reports" className="btn btn-secondary">
              View All Reports
            </Link>
          </div>
        </div>
        
        {reports.length > 0 ? (
          <div className="table-container">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Course</th>
                  <th>Class</th>
                  <th>Students Present</th>
                  <th>Attendance Rate</th>
                  <th>Topic</th>
                </tr>
              </thead>
              <tbody>
                {reports.slice(0, 5).map(report => {
                  const attendanceRate = report.actual_students_present && report.total_registered_students 
                    ? (report.actual_students_present / report.total_registered_students * 100).toFixed(1)
                    : 0;
                  
                  return (
                    <tr key={report.id}>
                      <td>
                        {report.date_of_lecture 
                          ? new Date(report.date_of_lecture).toLocaleDateString() 
                          : 'N/A'
                        }
                      </td>
                      <td>{report.course_name || 'N/A'}</td>
                      <td>{report.class_name || 'N/A'}</td>
                      <td>
                        {report.actual_students_present || 0}/{report.total_registered_students || 0}
                      </td>
                      <td>
                        <div className="attendance-rate">
                          <span className={`rate ${attendanceRate >= 80 ? 'high' : attendanceRate >= 60 ? 'medium' : 'low'}`}>
                            {attendanceRate}%
                          </span>
                        </div>
                      </td>
                      <td className="topic-cell">
                        {(report.topic_taught || 'No topic specified').substring(0, 50)}
                        {(report.topic_taught || '').length > 50 ? '...' : ''}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="empty-state">
            <div className="empty-icon">📝</div>
            <h3>No Reports Yet</h3>
            <p>You haven't submitted any reports yet. Start by creating your first report.</p>
            <button 
              className="btn btn-primary"
              onClick={() => setShowReportForm(true)}
            >
              Create First Report
            </button>
          </div>
        )}
      </div>

      {/* Upcoming Classes - Shows ACTUAL user classes */}
      {classes.length > 0 && (
        <div className="recent-section">
          <div className="section-header">
            <h2>Your Classes</h2>
            <div className="section-info">
              <span>Showing your {classes.length} classes</span>
              <Link to="/lecturer/classes" className="btn btn-secondary">
                View All Classes
              </Link>
            </div>
          </div>
          <div className="classes-grid">
            {classes.slice(0, 4).map(classItem => (
              <div key={classItem.id} className="class-card">
                <h4 className="class-name">{classItem.name}</h4>
                <p className="class-code">{classItem.code}</p>
                <p className="class-schedule">{classItem.schedule}</p>
                <p className="class-students">{classItem.students} students</p>
                {classItem.room && <p className="class-room">{classItem.room}</p>}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Refresh Status */}
      {isRefreshing && (
        <div className="refresh-status">
          <span>🔄 Updating dashboard data...</span>
        </div>
      )}

      {/* Data Status Indicator */}
      <div className="api-status">
        <small>
          📊 Showing: {reports.length} reports & {classes.length} classes
        </small>
      </div>
    </div>
  );
};

export default LecturerDashboard;