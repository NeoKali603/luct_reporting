import React, { useState, useEffect } from 'react';
import api from '../../utils/api';
import './PLMonitoring.css';

const PLMonitoring = () => {
  const [programData, setProgramData] = useState([]);
  const [performanceMetrics, setPerformanceMetrics] = useState({});
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [selectedStream, setSelectedStream] = useState(null);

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
          status: 'Excellent',
          details: {
            students: 450,
            completion_rate: 94,
            top_courses: [
              { name: 'Introduction to Programming', attendance: 88, rating: 4.8 },
              { name: 'Data Structures', attendance: 85, rating: 4.7 },
              { name: 'Database Systems', attendance: 82, rating: 4.5 }
            ],
            lecturers: [
              { name: 'Dr. Smith', courses: 2, avg_rating: 4.7 },
              { name: 'Dr. Johnson', courses: 1, avg_rating: 4.6 },
              { name: 'Dr. Williams', courses: 2, avg_rating: 4.8 },
              { name: 'Prof. Brown', courses: 1, avg_rating: 4.4 }
            ],
            recent_activities: [
              'New course "Machine Learning" added',
              'Attendance improved by 5% this month',
              '2 new lecturers joined the stream'
            ],
            challenges: [
              'High demand for lab resources',
              'Need more TA support for large classes'
            ]
          }
        },
        { 
          stream: 'Information Technology', 
          prl: 'Dr. Davis',
          total_courses: 6,
          total_lecturers: 5,
          avg_attendance: 79,
          avg_rating: 4.3,
          status: 'Good',
          details: {
            students: 320,
            completion_rate: 89,
            top_courses: [
              { name: 'Network Fundamentals', attendance: 81, rating: 4.4 },
              { name: 'System Administration', attendance: 78, rating: 4.2 },
              { name: 'Cybersecurity Basics', attendance: 76, rating: 4.3 }
            ],
            lecturers: [
              { name: 'Dr. Miller', courses: 2, avg_rating: 4.5 },
              { name: 'Dr. Wilson', courses: 1, avg_rating: 4.2 },
              { name: 'Prof. Taylor', courses: 1, avg_rating: 4.1 },
              { name: 'Dr. Clark', courses: 1, avg_rating: 4.4 }
            ],
            recent_activities: [
              'Updated curriculum for IT infrastructure course',
              'Partnership with local IT companies established',
              'Lab equipment upgraded'
            ],
            challenges: [
              'Lower attendance in evening classes',
              'Need updated software licenses'
            ]
          }
        },
        { 
          stream: 'Software Engineering', 
          prl: 'Dr. Wilson',
          total_courses: 7,
          total_lecturers: 5,
          avg_attendance: 87,
          avg_rating: 4.7,
          status: 'Excellent',
          details: {
            students: 480,
            completion_rate: 96,
            top_courses: [
              { name: 'Object-Oriented Programming', attendance: 89, rating: 4.8 },
              { name: 'Software Design Patterns', attendance: 86, rating: 4.7 },
              { name: 'Agile Methodology', attendance: 88, rating: 4.9 }
            ],
            lecturers: [
              { name: 'Dr. Martinez', courses: 2, avg_rating: 4.8 },
              { name: 'Dr. Garcia', courses: 1, avg_rating: 4.9 },
              { name: 'Prof. Lee', courses: 2, avg_rating: 4.6 },
              { name: 'Dr. Harris', courses: 1, avg_rating: 4.7 }
            ],
            recent_activities: [
              'Industry workshop conducted successfully',
              'Student projects featured in tech exhibition',
              'New internship program launched'
            ],
            challenges: [
              'High competition for industry placements',
              'Need more project collaboration tools'
            ]
          }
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

  const handleViewDetails = (stream) => {
    setSelectedStream(stream);
    setShowDetailsModal(true);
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
                  <button 
                    className="btn btn-primary" 
                    style={{ padding: '0.25rem 0.5rem', fontSize: '0.875rem' }}
                    onClick={() => handleViewDetails(stream)}
                  >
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

      {/* Stream Details Modal */}
      {showDetailsModal && selectedStream && (
        <div className="modal-overlay">
          <div className="modal-content large-modal">
            <div className="modal-header">
              <h3>{selectedStream.stream} - Detailed Overview</h3>
              <button 
                className="modal-close"
                onClick={() => setShowDetailsModal(false)}
              >
                ×
              </button>
            </div>
            <div className="modal-body">
              {/* Overview Section */}
              <div className="details-section">
                <h4>Overview</h4>
                <div className="overview-grid">
                  <div className="overview-item">
                    <strong>Program Leader:</strong>
                    <span>{selectedStream.prl}</span>
                  </div>
                  <div className="overview-item">
                    <strong>Total Courses:</strong>
                    <span>{selectedStream.total_courses}</span>
                  </div>
                  <div className="overview-item">
                    <strong>Total Lecturers:</strong>
                    <span>{selectedStream.total_lecturers}</span>
                  </div>
                  <div className="overview-item">
                    <strong>Total Students:</strong>
                    <span>{selectedStream.details.students}</span>
                  </div>
                  <div className="overview-item">
                    <strong>Average Attendance:</strong>
                    <span>{selectedStream.avg_attendance}%</span>
                  </div>
                  <div className="overview-item">
                    <strong>Average Rating:</strong>
                    <span>{selectedStream.avg_rating}/5</span>
                  </div>
                  <div className="overview-item">
                    <strong>Completion Rate:</strong>
                    <span>{selectedStream.details.completion_rate}%</span>
                  </div>
                  <div className="overview-item">
                    <strong>Status:</strong>
                    <span 
                      className="status" 
                      style={{ 
                        backgroundColor: getStatusColor(selectedStream.status) + '20',
                        color: getStatusColor(selectedStream.status)
                      }}
                    >
                      {selectedStream.status}
                    </span>
                  </div>
                </div>
              </div>

              {/* Top Courses Section */}
              <div className="details-section">
                <h4>Top Performing Courses</h4>
                <div className="courses-list">
                  {selectedStream.details.top_courses.map((course, index) => (
                    <div key={index} className="course-item">
                      <div className="course-name">{course.name}</div>
                      <div className="course-stats">
                        <span className="attendance">{course.attendance}% attendance</span>
                        <span className="rating">⭐ {course.rating}/5</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Lecturers Section */}
              <div className="details-section">
                <h4>Lecturer Performance</h4>
                <div className="lecturers-grid">
                  {selectedStream.details.lecturers.map((lecturer, index) => (
                    <div key={index} className="lecturer-card">
                      <div className="lecturer-name">{lecturer.name}</div>
                      <div className="lecturer-details">
                        <span>{lecturer.courses} course(s)</span>
                        <span className="rating">⭐ {lecturer.avg_rating}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Recent Activities Section */}
              <div className="details-section">
                <h4>Recent Activities</h4>
                <ul className="activities-list">
                  {selectedStream.details.recent_activities.map((activity, index) => (
                    <li key={index} className="activity-item">
                      ✅ {activity}
                    </li>
                  ))}
                </ul>
              </div>

              {/* Challenges Section */}
              <div className="details-section">
                <h4>Current Challenges</h4>
                <ul className="challenges-list">
                  {selectedStream.details.challenges.map((challenge, index) => (
                    <li key={index} className="challenge-item">
                      ⚠️ {challenge}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
            <div className="modal-footer">
              <button 
                className="btn btn-primary"
                onClick={() => setShowDetailsModal(false)}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PLMonitoring;