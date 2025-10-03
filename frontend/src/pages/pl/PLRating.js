import React, { useState, useEffect } from 'react';
import api from '../../utils/api';

const PLRating = () => {
  const [programRatings, setProgramRatings] = useState([]);
  const [streamComparison, setStreamComparison] = useState([]);

  useEffect(() => {
    fetchRatingData();
  }, []);

  const fetchRatingData = async () => {
    try {
      // Mock data for program-wide ratings
      const mockProgramRatings = [
        { 
          metric: 'Overall Program Satisfaction',
          rating: 4.5,
          trend: 'up',
          change: '+0.2',
          comparison: 'vs Last Semester'
        },
        { 
          metric: 'Teaching Quality',
          rating: 4.6,
          trend: 'stable',
          change: '0.0',
          comparison: 'vs Last Semester'
        },
        { 
          metric: 'Course Content',
          rating: 4.4,
          trend: 'up',
          change: '+0.3',
          comparison: 'vs Last Semester'
        },
        { 
          metric: 'Learning Resources',
          rating: 4.2,
          trend: 'down',
          change: '-0.1',
          comparison: 'vs Last Semester'
        },
      ];

      const mockStreamComparison = [
        { stream: 'Computer Science', avgRating: 4.6, satisfaction: 92, trend: 'up' },
        { stream: 'Information Technology', avgRating: 4.3, satisfaction: 85, trend: 'stable' },
        { stream: 'Software Engineering', avgRating: 4.7, satisfaction: 94, trend: 'up' },
      ];

      setProgramRatings(mockProgramRatings);
      setStreamComparison(mockStreamComparison);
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

  const getTrendColor = (trend) => {
    switch (trend) {
      case 'up': return '#10b981';
      case 'down': return '#ef4444';
      default: return '#6b7280';
    }
  };

  return (
    <div className="dashboard-container">
      <div className="dashboard-header">
        <h1 className="dashboard-title">Program Leader - Rating</h1>
        <p className="dashboard-subtitle">
          View program-wide ratings and performance metrics
        </p>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-number">4.5</div>
          <div className="stat-label">Program Avg Rating</div>
        </div>
        <div className="stat-card">
          <div className="stat-number">89%</div>
          <div className="stat-label">Satisfaction Rate</div>
        </div>
        <div className="stat-card">
          <div className="stat-number">+5%</div>
          <div className="stat-label">Improvement</div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem', marginTop: '2rem' }}>
        <div className="table-container">
          <h3 style={{ marginBottom: '1rem', color: '#1e3a8a' }}>Program Ratings</h3>
          <table className="data-table">
            <thead>
              <tr>
                <th>Metric</th>
                <th>Rating</th>
                <th>Trend</th>
                <th>Change</th>
                <th>Comparison</th>
              </tr>
            </thead>
            <tbody>
              {programRatings.map((metric, index) => (
                <tr key={index}>
                  <td>{metric.metric}</td>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <span style={{ fontWeight: '600' }}>{metric.rating}</span>
                      <div style={{ display: 'flex', gap: '0.1rem' }}>
                        {[1, 2, 3, 4, 5].map(star => (
                          <span
                            key={star}
                            style={{
                              color: star <= Math.floor(metric.rating) ? '#fbbf24' : '#d1d5db',
                              fontSize: '0.875rem'
                            }}
                          >
                            ★
                          </span>
                        ))}
                      </div>
                    </div>
                  </td>
                  <td style={{ color: getTrendColor(metric.trend) }}>
                    {getTrendIcon(metric.trend)}
                  </td>
                  <td style={{ color: getTrendColor(metric.trend) }}>
                    {metric.change}
                  </td>
                  <td>{metric.comparison}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="table-container">
          <h3 style={{ marginBottom: '1rem', color: '#1e3a8a' }}>Stream Comparison</h3>
          <table className="data-table">
            <thead>
              <tr>
                <th>Stream</th>
                <th>Avg Rating</th>
                <th>Satisfaction</th>
                <th>Trend</th>
              </tr>
            </thead>
            <tbody>
              {streamComparison.map((stream, index) => (
                <tr key={index}>
                  <td>{stream.stream}</td>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <span style={{ fontWeight: '600' }}>{stream.avgRating}</span>
                      <div style={{ display: 'flex', gap: '0.1rem' }}>
                        {[1, 2, 3, 4, 5].map(star => (
                          <span
                            key={star}
                            style={{
                              color: star <= Math.floor(stream.avgRating) ? '#fbbf24' : '#d1d5db',
                              fontSize: '0.875rem'
                            }}
                          >
                            ★
                          </span>
                        ))}
                      </div>
                    </div>
                  </td>
                  <td>{stream.satisfaction}%</td>
                  <td style={{ color: getTrendColor(stream.trend) }}>
                    {getTrendIcon(stream.trend)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default PLRating;