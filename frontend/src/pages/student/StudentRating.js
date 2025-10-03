import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import api from '../../utils/api';

const StudentRating = () => {
  const [courses, setCourses] = useState([]);
  const [ratings, setRatings] = useState({});
  const [feedback, setFeedback] = useState({});

  useEffect(() => {
    fetchCourses();
  }, []);

  const fetchCourses = async () => {
    try {
      // Mock data
      const mockCourses = [
        { id: 1, name: 'Introduction to Programming', lecturer: 'Dr. Smith', code: 'CS101' },
        { id: 2, name: 'Database Systems', lecturer: 'Dr. Johnson', code: 'CS102' },
        { id: 3, name: 'Web Development', lecturer: 'Dr. Williams', code: 'CS103' },
      ];
      setCourses(mockCourses);
    } catch (error) {
      console.error('Error fetching courses:', error);
    }
  };

  const handleRatingChange = (courseId, rating) => {
    setRatings(prev => ({
      ...prev,
      [courseId]: rating
    }));
  };

  const handleFeedbackChange = (courseId, text) => {
    setFeedback(prev => ({
      ...prev,
      [courseId]: text
    }));
  };

  const submitRating = async (courseId) => {
    try {
      const rating = ratings[courseId];
      const feedbackText = feedback[courseId];
      
      if (!rating) {
        toast.error('Please select a rating');
        return;
      }

      // In real app, this would be an API call
      console.log('Submitting rating:', { courseId, rating, feedback: feedbackText });
      toast.success('Rating submitted successfully!');
      
      // Clear the form
      setRatings(prev => {
        const newRatings = { ...prev };
        delete newRatings[courseId];
        return newRatings;
      });
      setFeedback(prev => {
        const newFeedback = { ...prev };
        delete newFeedback[courseId];
        return newFeedback;
      });
    } catch (error) {
      console.error('Error submitting rating:', error);
      toast.error('Failed to submit rating');
    }
  };

  return (
    <div className="dashboard-container">
      <div className="dashboard-header">
        <h1 className="dashboard-title">Course Rating</h1>
        <p className="dashboard-subtitle">
          Provide ratings and feedback for your courses and lecturers
        </p>
      </div>

      <div className="features-grid">
        {courses.map(course => (
          <div key={course.id} className="feature-card">
            <h3 className="feature-title">{course.name}</h3>
            <p className="feature-description">
              Lecturer: {course.lecturer}<br />
              Course Code: {course.code}
            </p>
            
            <div style={{ marginTop: '1.5rem' }}>
              <label className="form-label">Rating</label>
              <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1rem' }}>
                {[1, 2, 3, 4, 5].map(star => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => handleRatingChange(course.id, star)}
                    style={{
                      background: 'none',
                      border: 'none',
                      fontSize: '1.5rem',
                      cursor: 'pointer',
                      color: star <= (ratings[course.id] || 0) ? '#fbbf24' : '#d1d5db'
                    }}
                  >
                    ★
                  </button>
                ))}
              </div>
              
              <div className="form-group">
                <label className="form-label">Feedback (Optional)</label>
                <textarea
                  className="form-input form-textarea"
                  value={feedback[course.id] || ''}
                  onChange={(e) => handleFeedbackChange(course.id, e.target.value)}
                  placeholder="Share your feedback about this course..."
                  rows="3"
                />
              </div>
              
              <button
                className="btn btn-primary"
                onClick={() => submitRating(course.id)}
                disabled={!ratings[course.id]}
              >
                Submit Rating
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default StudentRating;