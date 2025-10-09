import React, { useState, useEffect } from 'react';
import api from '../../utils/api';
import './PRLMonitoring.css';

const PRLMonitoring = () => {
  const [classData, setClassData] = useState([]);
  const [performanceMetrics, setPerformanceMetrics] = useState({});
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [selectedClass, setSelectedClass] = useState(null);

  useEffect(() => {
    fetchMonitoringData();
  }, []);

  const fetchMonitoringData = async () => {
    try {
      // Mock data for class monitoring
      const mockClassData = [
        { 
          class_name: 'CS101-A', 
          course_code: 'CS101',
          course_name: 'Introduction to Programming',
          lecturer: 'Dr. Smith',
          total_students: 45,
          current_attendance: 88,
          avg_assignment_score: 78,
          assignments_submitted: 42,
          status: 'Excellent',
          details: {
            activities_completed: 12,
            pending_activities: 2,
            top_performers: [
              { name: 'John Doe', score: 95, attendance: 100 },
              { name: 'Jane Smith', score: 92, attendance: 95 },
              { name: 'Mike Johnson', score: 90, attendance: 98 }
            ],
            recent_activities: [
              'Programming Assignment 1 - 85% avg score',
              'Midterm Exam - 82% avg score',
              'Lab Exercise 1 - 88% completion'
            ],
            challenges: [
              '5 students with attendance below 70%',
              '3 students scoring below 60% on assignments',
              'Need additional support for algorithm concepts'
            ],
            resources: [
              'Textbook: "Introduction to Java Programming"',
              'Online platform: Codecademy Java course',
              'Tutorial sessions: Mon & Wed 3-4 PM'
            ]
          }
        },
        { 
          class_name: 'CS101-B', 
          course_code: 'CS101',
          course_name: 'Introduction to Programming',
          lecturer: 'Dr. Smith',
          total_students: 42,
          current_attendance: 85,
          avg_assignment_score: 81,
          assignments_submitted: 38,
          status: 'Good',
          details: {
            activities_completed: 10,
            pending_activities: 3,
            top_performers: [
              { name: 'Sarah Wilson', score: 94, attendance: 100 },
              { name: 'David Brown', score: 89, attendance: 92 },
              { name: 'Emily Davis', score: 87, attendance: 95 }
            ],
            recent_activities: [
              'Programming Assignment 1 - 79% avg score',
              'Midterm Exam - 84% avg score',
              'Lab Exercise 1 - 85% completion'
            ],
            challenges: [
              '7 students struggling with basic syntax',
              'Low participation in class discussions',
              'Need more practice exercises for loops'
            ],
            resources: [
              'Textbook: "Python Crash Course"',
              'Online platform: LeetCode easy problems',
              'Office hours: Tue & Thu 2-3 PM'
            ]
          }
        },
        { 
          class_name: 'CS102-A', 
          course_code: 'CS102',
          course_name: 'Database Systems',
          lecturer: 'Dr. Johnson',
          total_students: 38,
          current_attendance: 92,
          avg_assignment_score: 85,
          assignments_submitted: 36,
          status: 'Excellent',
          details: {
            activities_completed: 8,
            pending_activities: 1,
            top_performers: [
              { name: 'Alex Chen', score: 98, attendance: 100 },
              { name: 'Maria Garcia', score: 95, attendance: 97 },
              { name: 'James Wilson', score: 92, attendance: 100 }
            ],
            recent_activities: [
              'Database Design Project - 82% avg score',
              'SQL Queries Assignment - 88% avg score',
              'Midterm Exam - 85% avg score'
            ],
            challenges: [
              '2 students need help with complex joins',
              'Database normalization concepts challenging for some',
              'Need more real-world case studies'
            ],
            resources: [
              'Textbook: "Database System Concepts"',
              'Online tool: SQL Fiddle for practice',
              'Lab sessions: Fri 10 AM-12 PM'
            ]
          }
        },
        { 
          class_name: 'MATH201-C', 
          course_code: 'MATH201',
          course_name: 'Calculus II',
          lecturer: 'Dr. Brown',
          total_students: 35,
          current_attendance: 76,
          avg_assignment_score: 72,
          assignments_submitted: 28,
          status: 'Needs Attention',
          details: {
            activities_completed: 6,
            pending_activities: 4,
            top_performers: [
              { name: 'Robert Taylor', score: 88, attendance: 85 },
              { name: 'Lisa Anderson', score: 85, attendance: 80 },
              { name: 'Kevin Lee', score: 82, attendance: 78 }
            ],
            recent_activities: [
              'Integration Techniques Quiz - 70% avg score',
              'Application Problems - 68% avg score',
              'Chapter 4 Homework - 75% avg score'
            ],
            challenges: [
              '12 students with attendance below 75%',
              'High failure rate on integration problems',
              'Need supplemental instruction sessions'
            ],
            resources: [
              'Textbook: "Calculus: Early Transcendentals"',
              'Online resource: Khan Academy Calculus',
              'Tutoring: Math Center daily 1-5 PM'
            ]
          }
        },
      ];

      const mockMetrics = {
        overallAttendance: 85,
        overallScore: 79,
        totalStudents: 160,
        submissionRate: 90
      };

      setClassData(mockClassData);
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

  const handleViewDetails = (classItem) => {
    setSelectedClass(classItem);
    setShowDetailsModal(true);
  };

  const calculateSubmissionRate = (submitted, total) => {
    return Math.round((submitted / total) * 100);
  };

  return (
    <div className="dashboard-container">
      <div className="dashboard-header">
        <h1 className="dashboard-title">PRL - Class Monitoring</h1>
        <p className="dashboard-subtitle">
          Monitor class performance, attendance, and assignment completion across your classes
        </p>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-number">{performanceMetrics.overallAttendance}%</div>
          <div className="stat-label">Overall Attendance</div>
        </div>
        <div className="stat-card">
          <div className="stat-number">{performanceMetrics.overallScore}%</div>
          <div className="stat-label">Avg Assignment Score</div>
        </div>
        <div className="stat-card">
          <div className="stat-number">{performanceMetrics.totalStudents}</div>
          <div className="stat-label">Total Students</div>
        </div>
        <div className="stat-card">
          <div className="stat-number">{performanceMetrics.submissionRate}%</div>
          <div className="stat-label">Submission Rate</div>
        </div>
      </div>

      <div className="table-container" style={{ marginTop: '2rem' }}>
        <h3 style={{ marginBottom: '1rem', color: '#1e3a8a' }}>Class Performance Overview</h3>
        <table className="data-table">
          <thead>
            <tr>
              <th>Class Name</th>
              <th>Course</th>
              <th>Lecturer</th>
              <th>Students</th>
              <th>Attendance</th>
              <th>Avg Score</th>
              <th>Submissions</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {classData.map((classItem, index) => (
              <tr key={index}>
                <td>
                  <div>
                    <div style={{ fontWeight: '600', color: '#1e293b' }}>{classItem.class_name}</div>
                    <div style={{ fontSize: '0.75rem', color: '#64748b' }}>{classItem.course_code}</div>
                  </div>
                </td>
                <td>{classItem.course_name}</td>
                <td>{classItem.lecturer}</td>
                <td>{classItem.total_students}</td>
                <td>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <span>{classItem.current_attendance}%</span>
                    <div 
                      style={{
                        width: '40px',
                        height: '4px',
                        backgroundColor: '#e2e8f0',
                        borderRadius: '2px',
                        overflow: 'hidden'
                      }}
                    >
                      <div 
                        style={{
                          width: `${classItem.current_attendance}%`,
                          height: '100%',
                          backgroundColor: classItem.current_attendance >= 85 ? '#10b981' : 
                                         classItem.current_attendance >= 75 ? '#3b82f6' : 
                                         classItem.current_attendance >= 65 ? '#f59e0b' : '#ef4444'
                        }}
                      />
                    </div>
                  </div>
                </td>
                <td>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <span>{classItem.avg_assignment_score}%</span>
                    <div 
                      style={{
                        width: '40px',
                        height: '4px',
                        backgroundColor: '#e2e8f0',
                        borderRadius: '2px',
                        overflow: 'hidden'
                      }}
                    >
                      <div 
                        style={{
                          width: `${classItem.avg_assignment_score}%`,
                          height: '100%',
                          backgroundColor: classItem.avg_assignment_score >= 80 ? '#10b981' : 
                                         classItem.avg_assignment_score >= 70 ? '#3b82f6' : 
                                         classItem.avg_assignment_score >= 60 ? '#f59e0b' : '#ef4444'
                        }}
                      />
                    </div>
                  </div>
                </td>
                <td>
                  <div>
                    {classItem.assignments_submitted}/{classItem.total_students}
                    <div style={{ fontSize: '0.75rem', color: '#64748b' }}>
                      ({calculateSubmissionRate(classItem.assignments_submitted, classItem.total_students)}%)
                    </div>
                  </div>
                </td>
                <td>
                  <span 
                    className="status" 
                    style={{ 
                      backgroundColor: getStatusColor(classItem.status) + '20',
                      color: getStatusColor(classItem.status)
                    }}
                  >
                    {classItem.status}
                  </span>
                </td>
                <td>
                  <button 
                    className="btn btn-primary" 
                    style={{ padding: '0.25rem 0.5rem', fontSize: '0.875rem' }}
                    onClick={() => handleViewDetails(classItem)}
                  >
                    View Details
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        
        {classData.length === 0 && (
          <div style={{ textAlign: 'center', padding: '2rem', color: '#6b7280' }}>
            No class data available.
          </div>
        )}
      </div>

      {/* Class Details Modal */}
      {showDetailsModal && selectedClass && (
        <div className="modal-overlay">
          <div className="modal-content large-modal">
            <div className="modal-header">
              <h3>{selectedClass.class_name} - {selectedClass.course_name} - Detailed Overview</h3>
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
                <h4>Class Overview</h4>
                <div className="overview-grid">
                  <div className="overview-item">
                    <strong>Course Code:</strong>
                    <span>{selectedClass.course_code}</span>
                  </div>
                  <div className="overview-item">
                    <strong>Course Name:</strong>
                    <span>{selectedClass.course_name}</span>
                  </div>
                  <div className="overview-item">
                    <strong>Lecturer:</strong>
                    <span>{selectedClass.lecturer}</span>
                  </div>
                  <div className="overview-item">
                    <strong>Total Students:</strong>
                    <span>{selectedClass.total_students}</span>
                  </div>
                  <div className="overview-item">
                    <strong>Current Attendance:</strong>
                    <span>{selectedClass.current_attendance}%</span>
                  </div>
                  <div className="overview-item">
                    <strong>Average Assignment Score:</strong>
                    <span>{selectedClass.avg_assignment_score}%</span>
                  </div>
                  <div className="overview-item">
                    <strong>Assignments Submitted:</strong>
                    <span>{selectedClass.assignments_submitted}/{selectedClass.total_students}</span>
                  </div>
                  <div className="overview-item">
                    <strong>Activities Completed:</strong>
                    <span>{selectedClass.details.activities_completed}</span>
                  </div>
                  <div className="overview-item">
                    <strong>Pending Activities:</strong>
                    <span>{selectedClass.details.pending_activities}</span>
                  </div>
                  <div className="overview-item">
                    <strong>Status:</strong>
                    <span 
                      className="status" 
                      style={{ 
                        backgroundColor: getStatusColor(selectedClass.status) + '20',
                        color: getStatusColor(selectedClass.status)
                      }}
                    >
                      {selectedClass.status}
                    </span>
                  </div>
                </div>
              </div>

              {/* Top Performers Section */}
              <div className="details-section">
                <h4>Top Performing Students</h4>
                <div className="performers-list">
                  {selectedClass.details.top_performers.map((student, index) => (
                    <div key={index} className="performer-item">
                      <div className="student-info">
                        <div className="student-name">{student.name}</div>
                        <div className="student-stats">
                          <span className="score">Score: {student.score}%</span>
                          <span className="attendance">Attendance: {student.attendance}%</span>
                        </div>
                      </div>
                      <div className="performance-badge">
                        {student.score >= 90 ? '⭐ Excellent' : 
                         student.score >= 80 ? '👍 Good' : '📚 Improving'}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Recent Activities Section */}
              <div className="details-section">
                <h4>Recent Activities & Assessments</h4>
                <ul className="activities-list">
                  {selectedClass.details.recent_activities.map((activity, index) => (
                    <li key={index} className="activity-item">
                      📊 {activity}
                    </li>
                  ))}
                </ul>
              </div>

              {/* Challenges Section */}
              <div className="details-section">
                <h4>Current Challenges & Areas for Improvement</h4>
                <ul className="challenges-list">
                  {selectedClass.details.challenges.map((challenge, index) => (
                    <li key={index} className="challenge-item">
                      ⚠️ {challenge}
                    </li>
                  ))}
                </ul>
              </div>

              {/* Resources Section */}
              <div className="details-section">
                <h4>Teaching Resources & Support</h4>
                <ul className="resources-list">
                  {selectedClass.details.resources.map((resource, index) => (
                    <li key={index} className="resource-item">
                      📚 {resource}
                    </li>
                  ))}
                </ul>
              </div>

              {/* Action Items Section */}
              <div className="details-section">
                <h4>Recommended Actions</h4>
                <div className="action-items">
                  {selectedClass.status === 'Needs Attention' && (
                    <>
                      <div className="action-item">
                        <strong>Immediate:</strong> Schedule extra help sessions for struggling students
                      </div>
                      <div className="action-item">
                        <strong>Short-term:</strong> Review and adjust teaching materials for challenging topics
                      </div>
                      <div className="action-item">
                        <strong>Ongoing:</strong> Increase frequency of formative assessments
                      </div>
                    </>
                  )}
                  {selectedClass.status === 'Good' && (
                    <>
                      <div className="action-item">
                        <strong>Maintain:</strong> Continue current teaching strategies
                      </div>
                      <div className="action-item">
                        <strong>Enhance:</strong> Introduce advanced topics for high performers
                      </div>
                    </>
                  )}
                  {selectedClass.status === 'Excellent' && (
                    <>
                      <div className="action-item">
                        <strong>Leverage:</strong> Use top performers as peer mentors
                      </div>
                      <div className="action-item">
                        <strong>Expand:</strong> Introduce project-based learning opportunities
                      </div>
                    </>
                  )}
                </div>
              </div>
            </div>
            <div className="modal-footer">
              <button 
                className="btn btn-primary"
                onClick={() => setShowDetailsModal(false)}
              >
                Close
              </button>
              <button 
                className="btn btn-secondary"
                onClick={() => {
                  // Add action for generating class report
                  console.log('Generate report for:', selectedClass.class_name);
                }}
              >
                Generate Class Report
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PRLMonitoring;