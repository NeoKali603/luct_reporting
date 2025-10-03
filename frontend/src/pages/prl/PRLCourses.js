import React, { useState, useEffect } from 'react';
import api from '../../utils/api';

const PRLCourses = () => {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCourses();
  }, []);

  const fetchCourses = async () => {
    try {
      // Mock data
      const mockCourses = [
        { 
          id: 1, 
          code: 'CS101', 
          name: 'Introduction to Programming', 
          lecturer: 'Dr. Smith',
          stream: 'Computer Science',
          students: 45,
          status: 'Active'
        },
        { 
          id: 2, 
          code: 'CS102', 
          name: 'Database Systems', 
          lecturer: 'Dr. Johnson',
          stream: 'Computer Science',
          students: 38,
          status: 'Active'
        },
        { 
          id: 3, 
          code: 'CS103', 
          name: 'Web Development', 
          lecturer: 'Dr. Williams',
          stream: 'Computer Science',
          students: 42,
          status: 'Active'
        },
      ];
      setCourses(mockCourses);
    } catch (error) {
      console.error('Error fetching courses:', error);
      setCourses([]);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="dashboard-container loading">Loading courses...</div>;
  }

  return (
    <div className="dashboard-container">
      <div className="dashboard-header">
        <h1 className="dashboard-title">PRL - Courses</h1>
        <p className="dashboard-subtitle">
          View all courses and lectures under your academic stream
        </p>
      </div>

      <div className="table-container">
        <table className="data-table">
          <thead>
            <tr>
              <th>Course Code</th>
              <th>Course Name</th>
              <th>Lecturer</th>
              <th>Stream</th>
              <th>Students</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {courses.map(course => (
              <tr key={course.id}>
                <td>{course.code}</td>
                <td>{course.name}</td>
                <td>{course.lecturer}</td>
                <td>{course.stream}</td>
                <td>{course.students}</td>
                <td>
                  <span className={`status ${course.status === 'Active' ? 'present' : 'absent'}`}>
                    {course.status}
                  </span>
                </td>
                <td>
                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <button className="btn btn-primary" style={{ padding: '0.25rem 0.5rem', fontSize: '0.875rem' }}>
                      View Details
                    </button>
                    <button className="btn btn-secondary" style={{ padding: '0.25rem 0.5rem', fontSize: '0.875rem' }}>
                      Reports
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        
        {courses.length === 0 && (
          <div style={{ textAlign: 'center', padding: '2rem', color: '#6b7280' }}>
            No courses found in your stream.
          </div>
        )}
      </div>
    </div>
  );
};

export default PRLCourses;