import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import api from '../../utils/api';

const PLCourses = () => {
  const [courses, setCourses] = useState([]);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newCourse, setNewCourse] = useState({
    code: '',
    name: '',
    stream: '',
    credits: '',
    description: ''
  });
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
          stream: 'Computer Science',
          credits: 3,
          lecturer: 'Dr. Smith',
          status: 'Active'
        },
        { 
          id: 2, 
          code: 'CS102', 
          name: 'Database Systems', 
          stream: 'Computer Science',
          credits: 3,
          lecturer: 'Dr. Johnson',
          status: 'Active'
        },
        { 
          id: 3, 
          code: 'CS201', 
          name: 'Advanced Programming', 
          stream: 'Computer Science',
          credits: 4,
          lecturer: 'Dr. Williams',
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

  const handleAddCourse = async (e) => {
    e.preventDefault();
    try {
      // In real app, this would be an API call
      const courseToAdd = {
        id: courses.length + 1,
        ...newCourse,
        status: 'Active',
        lecturer: 'To be assigned'
      };
      
      setCourses(prev => [...prev, courseToAdd]);
      toast.success('Course added successfully!');
      setShowAddForm(false);
      setNewCourse({
        code: '',
        name: '',
        stream: '',
        credits: '',
        description: ''
      });
    } catch (error) {
      console.error('Error adding course:', error);
      toast.error('Failed to add course');
    }
  };

  const handleInputChange = (e) => {
    setNewCourse({
      ...newCourse,
      [e.target.name]: e.target.value
    });
  };

  if (loading) {
    return <div className="dashboard-container loading">Loading courses...</div>;
  }

  return (
    <div className="dashboard-container">
      <div className="dashboard-header">
        <h1 className="dashboard-title">Program Leader - Courses</h1>
        <p className="dashboard-subtitle">
          Add and assign lecture modules to courses in your program
        </p>
        <button 
          className="btn btn-primary"
          onClick={() => setShowAddForm(true)}
        >
          + Add New Course
        </button>
      </div>

      {showAddForm && (
        <div className="form-container" style={{ marginBottom: '2rem' }}>
          <h3>Add New Course</h3>
          <form onSubmit={handleAddCourse}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div className="form-group">
                <label className="form-label">Course Code</label>
                <input
                  type="text"
                  name="code"
                  className="form-input"
                  value={newCourse.code}
                  onChange={handleInputChange}
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label">Course Name</label>
                <input
                  type="text"
                  name="name"
                  className="form-input"
                  value={newCourse.name}
                  onChange={handleInputChange}
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label">Stream</label>
                <input
                  type="text"
                  name="stream"
                  className="form-input"
                  value={newCourse.stream}
                  onChange={handleInputChange}
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label">Credits</label>
                <input
                  type="number"
                  name="credits"
                  className="form-input"
                  value={newCourse.credits}
                  onChange={handleInputChange}
                  required
                />
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Description</label>
              <textarea
                name="description"
                className="form-input form-textarea"
                value={newCourse.description}
                onChange={handleInputChange}
                required
              />
            </div>
            <div style={{ display: 'flex', gap: '1rem' }}>
              <button type="submit" className="btn btn-primary">
                Add Course
              </button>
              <button 
                type="button" 
                className="btn btn-secondary"
                onClick={() => setShowAddForm(false)}
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="table-container">
        <table className="data-table">
          <thead>
            <tr>
              <th>Course Code</th>
              <th>Course Name</th>
              <th>Stream</th>
              <th>Credits</th>
              <th>Lecturer</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {courses.map(course => (
              <tr key={course.id}>
                <td>{course.code}</td>
                <td>{course.name}</td>
                <td>{course.stream}</td>
                <td>{course.credits}</td>
                <td>{course.lecturer}</td>
                <td>
                  <span className={`status ${course.status === 'Active' ? 'present' : 'absent'}`}>
                    {course.status}
                  </span>
                </td>
                <td>
                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <button className="btn btn-primary" style={{ padding: '0.25rem 0.5rem', fontSize: '0.875rem' }}>
                      Edit
                    </button>
                    <button className="btn btn-secondary" style={{ padding: '0.25rem 0.5rem', fontSize: '0.875rem' }}>
                      Assign Lecturer
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        
        {courses.length === 0 && (
          <div style={{ textAlign: 'center', padding: '2rem', color: '#6b7280' }}>
            No courses found. <button onClick={() => setShowAddForm(true)}>Add your first course</button>
          </div>
        )}
      </div>
    </div>
  );
};

export default PLCourses;