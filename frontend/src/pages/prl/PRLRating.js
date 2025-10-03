import React, { useState, useEffect } from 'react';
import api from '../../utils/api';

const PRLRating = () => {
  const [lecturerRatings, setLecturerRatings] = useState([]);
  const [courseRatings, setCourseRatings] = useState([]);

  useEffect(() => {
    fetchRatingData();
  }, []);

  const fetchRatingData = async () => {
    try {
      // Mock data for lecturer ratings
      const mockLecturerRatings = [
        { lecturer: 'Dr. Smith', course: 'CS101', avgRating: 4.8, totalRatings: 45, trend: 'up' },
        { lecturer: 'Dr. Johnson', course: 'CS102', avgRating: 4.5, totalRatings: 38, trend: 'stable' },
        { lecturer: 'Dr. Williams', course: 'CS103', avgRating: 4.2, totalRatings: 42, trend: 'up' },
        { lecturer: 'Dr. Brown', course: 'CS201', avgRating: 4.9, totalRatings: 35, trend: 'up' },
      ];

      const mockCourseRatings = [
        { course: 'CS101', avgRating: 4.7, difficulty: 'Medium', satisfaction: 92 },
        { course: 'CS102', avgRating: 4.4, difficulty: 'High', satisfaction: 85 },
        { course: 'CS103', avgRating: 4.3, difficulty: 'Medium', satisfaction: 88 },
        { course: 'CS201', avgRating: 4.8, difficulty: 'High', satisfaction: 94 },
      ];

      setLecturerRatings(mockLecturerRatings);
      setCourseRatings(mockCourseRatings);
    } catch (error) {
      console.error('Error fetching rating data:', error);
    }
  };

  const getTrendIcon = (trend) => {
    switch (trend) {
      case 'up': return '↗️';
      case 'down': return '↘️';
      default: return '→';
    }
  };

  const getDifficultyColor = (difficulty) => {
    switch (difficulty) {
      case 'High': return '#ef4444';
      case 'Medium': return '#f59e0b';
      case 'Low': return '#10b981';
      default: return '#6b7280';
    }
  };

  return (
    <div className="dashboard-container">
      <div className="dashboard-header">
        <h1 className="dashboard-title">PRL - Rating</h1>
        <p className="dashboard-subtitle">
          View and analyze lecturer ratings and student feedback across your stream
        </p>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-number">4.6</div>
          <div className="stat-label">Stream Avg Rating</div>
        </div>
        <div className="stat-card">
          <div className="stat-number">160</div>
          <div className="stat-label">Total Ratings</div>
        </div>
        <div className="stat-card">
          <div className="stat-number">92%</div>
          <div className="stat-label">Satisfaction Rate</div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem', marginTop: '2rem' }}>
        <div className="table-container">
          <h3 style={{ marginBottom: '1rem', color: '#1e3a8a' }}>Lecturer Ratings</h3>
          <table className="data-table">
            <thead>
              <tr>
                <th>Lecturer</th>
                <th>Course</th>
                <th>Avg Rating</th>
                <th>Ratings</th>
                <th>Trend</th>
              </tr>
            </thead>
            <tbody>
              {lecturerRatings.map((lecturer, index) => (
                <tr key={index}>
                  <td>{lecturer.lecturer}</td>
                  <td>{lecturer.course}</td>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <span style={{ fontWeight: '600' }}>{lecturer.avgRating}</span>
                      <div style={{ display: 'flex', gap: '0.1rem' }}>
                        {[1, 2, 3, 4, 5].map(star => (
                          <span
                            key={star}
                            style={{
                              color: star <= Math.floor(lecturer.avgRating) ? '#fbbf24' : '#d1d5db',
                              fontSize: '0.875rem'
                            }}
                          >
                            ★
                          </span>
                        ))}
                      </div>
                    </div>
                  </td>
                  <td>{lecturer.totalRatings}</td>
                  <td style={{ color: lecturer.trend === 'up' ? '#10b981' : lecturer.trend === 'down' ? '#ef4444' : '#6b7280' }}>
                    {getTrendIcon(lecturer.trend)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="table-container">
          <h3 style={{ marginBottom: '1rem', color: '#1e3a8a' }}>Course Ratings</h3>
          <table className="data-table">
            <thead>
              <tr>
                <th>Course</th>
                <th>Avg Rating</th>
                <th>Difficulty</th>
                <th>Satisfaction</th>
              </tr>
            </thead>
            <tbody>
              {courseRatings.map((course, index) => (
                <tr key={index}>
                  <td>{course.course}</td>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <span style={{ fontWeight: '600' }}>{course.avgRating}</span>
                      <div style={{ display: 'flex', gap: '0.1rem' }}>
                        {[1, 2, 3, 4, 5].map(star => (
                          <span
                            key={star}
                            style={{
                              color: star <= Math.floor(course.avgRating) ? '#fbbf24' : '#d1d5db',
                              fontSize: '0.875rem'
                            }}
                          >
                            ★
                          </span>
                        ))}
                      </div>
                    </div>
                  </td>
                  <td>
                    <span style={{ color: getDifficultyColor(course.difficulty) }}>
                      {course.difficulty}
                    </span>
                  </td>
                  <td>{course.satisfaction}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default PRLRating;