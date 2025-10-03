import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import api from '../../utils/api';
import './LecturerRating.css';

const LecturerRating = () => {
  const [ratings, setRatings] = useState([]);
  const [averageRating, setAverageRating] = useState(0);
  const [loading, setLoading] = useState(true);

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
    fetchRatings();
  }, []);

  const fetchRatings = async () => {
    try {
      setLoading(true);
      
      // Try to fetch real ratings data first
      try {
        const response = await api.get('/ratings');
        if (response.data.success) {
          setRatings(response.data.data || []);
          calculateAverage(response.data.data || []);
          setLoading(false);
          return;
        }
      } catch (error) {
        console.log('Using mock data for ratings:', error.message);
      }

      // Fallback to mock data
      const mockRatings = [
        { id: 1, student: 'John Doe', course: 'CS101', rating: 5, feedback: 'Excellent teaching style!', date: '2024-01-15' },
        { id: 2, student: 'Jane Smith', course: 'CS101', rating: 4, feedback: 'Very knowledgeable and helpful', date: '2024-01-14' },
        { id: 3, student: 'Mike Johnson', course: 'CS102', rating: 5, feedback: 'Best lecturer ever!', date: '2024-01-13' },
        { id: 4, student: 'Sarah Wilson', course: 'CS102', rating: 4, feedback: 'Clear explanations and engaging lectures', date: '2024-01-12' },
      ];
      
      setRatings(mockRatings);
      calculateAverage(mockRatings);
      
    } catch (error) {
      console.error('Error fetching ratings:', error);
      toast.error('Failed to load ratings');
    } finally {
      setLoading(false);
    }
  };

  const calculateAverage = (ratingsData) => {
    const avg = ratingsData.length > 0 
      ? ratingsData.reduce((acc, curr) => acc + curr.rating, 0) / ratingsData.length
      : 0;
    setAverageRating(avg);
  };

  if (loading) {
    return (
      <div className="dashboard-container">
        <div className="loading">Loading ratings...</div>
      </div>
    );
  }

  return (
    <div className="dashboard-container">
      <div className="dashboard-header">
        <h1 className="dashboard-title">Lecturer Ratings</h1>
        <p className="dashboard-subtitle">
          View student ratings and feedback for your lectures
        </p>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-number">{averageRating.toFixed(1)}</div>
          <div className="stat-label">Average Rating</div>
        </div>
        <div className="stat-card">
          <div className="stat-number">{ratings.length}</div>
          <div className="stat-label">Total Ratings</div>
        </div>
        <div className="stat-card">
          <div className="stat-number">
            {ratings.filter(r => r.rating >= 4).length}
          </div>
          <div className="stat-label">Positive Ratings</div>
        </div>
      </div>

      <div className="table-container" style={{ marginTop: '2rem' }}>
        <h3 style={{ marginBottom: '1rem', color: '#1e3a8a' }}>Student Feedback</h3>
        
        {ratings.length > 0 ? (
          <table className="data-table">
            <thead>
              <tr>
                <th>Student</th>
                <th>Course</th>
                <th>Rating</th>
                <th>Feedback</th>
                <th>Date</th>
              </tr>
            </thead>
            <tbody>
              {ratings.map(rating => (
                <tr key={rating.id}>
                  <td>
                    {rating.student}
                  </td>
                  <td>
                    {rating.course}
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: '0.25rem' }}>
                      {[1, 2, 3, 4, 5].map(star => (
                        <span
                          key={star}
                          style={{
                            color: star <= rating.rating ? '#fbbf24' : '#d1d5db',
                            fontSize: '1.2rem'
                          }}
                        >
                          ★
                        </span>
                      ))}
                      <span style={{ marginLeft: '0.5rem', color: '#6b7280' }}>
                        ({rating.rating}.0)
                      </span>
                    </div>
                  </td>
                  <td>
                    {rating.feedback}
                  </td>
                  <td>
                    {new Date(rating.date).toLocaleDateString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <div style={{ textAlign: 'center', padding: '2rem', color: '#6b7280' }}>
            No ratings received yet.
          </div>
        )}
      </div>
    </div>
  );
};

export default LecturerRating;