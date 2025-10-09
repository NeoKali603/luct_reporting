import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import api from '../../utils/api';
import './PLCourses.css';

const PLCourses = () => {
  const [courses, setCourses] = useState([]);
  const [showAddForm, setShowAddForm] = useState(false);
  const [showEditForm, setShowEditForm] = useState(false);
  const [showImportLectures, setShowImportLectures] = useState(false);
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [availableLectures, setAvailableLectures] = useState([]);
  const [selectedLectures, setSelectedLectures] = useState([]);
  const [newCourse, setNewCourse] = useState({
    code: '',
    name: '',
    stream: '',
    credits: '',
    description: ''
  });
  const [editingCourse, setEditingCourse] = useState({
    id: '',
    code: '',
    name: '',
    stream: '',
    credits: '',
    description: '',
    lecturer: '',
    status: 'Active'
  });
  const [loading, setLoading] = useState(true);
  const [lecturesLoading, setLecturesLoading] = useState(false);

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
          status: 'Active',
          lectures: ['LEC001', 'LEC002']
        },
        { 
          id: 2, 
          code: 'CS102', 
          name: 'Database Systems', 
          stream: 'Computer Science',
          credits: 3,
          lecturer: 'Dr. Johnson',
          status: 'Active',
          lectures: ['LEC003']
        },
        { 
          id: 3, 
          code: 'CS201', 
          name: 'Advanced Programming', 
          stream: 'Computer Science',
          credits: 4,
          lecturer: 'Dr. Williams',
          status: 'Active',
          lectures: []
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

  const fetchAvailableLectures = async () => {
    try {
      setLecturesLoading(true);
      // Mock API call to fetch available lectures
      const mockLectures = [
        { id: 'LEC001', title: 'Introduction to Programming Concepts', duration: '2 hours', category: 'Programming' },
        { id: 'LEC002', title: 'Variables and Data Types', duration: '1.5 hours', category: 'Programming' },
        { id: 'LEC003', title: 'Database Fundamentals', duration: '2 hours', category: 'Database' },
        { id: 'LEC004', title: 'SQL Basics', duration: '2.5 hours', category: 'Database' },
        { id: 'LEC005', title: 'Object-Oriented Programming', duration: '3 hours', category: 'Programming' },
      ];
      setAvailableLectures(mockLectures);
    } catch (error) {
      console.error('Error fetching lectures:', error);
      toast.error('Failed to load available lectures');
    } finally {
      setLecturesLoading(false);
    }
  };

  const handleAddCourse = async (e) => {
    e.preventDefault();
    try {
      const courseToAdd = {
        id: courses.length + 1,
        ...newCourse,
        status: 'Active',
        lecturer: 'To be assigned',
        lectures: []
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

  const handleEditCourse = (course) => {
    setEditingCourse({
      id: course.id,
      code: course.code,
      name: course.name,
      stream: course.stream,
      credits: course.credits,
      description: course.description || '',
      lecturer: course.lecturer,
      status: course.status
    });
    setShowEditForm(true);
  };

  const handleUpdateCourse = async (e) => {
    e.preventDefault();
    try {
      setCourses(prev => prev.map(course => 
        course.id === editingCourse.id 
          ? { 
              ...course,
              code: editingCourse.code,
              name: editingCourse.name,
              stream: editingCourse.stream,
              credits: editingCourse.credits,
              description: editingCourse.description,
              lecturer: editingCourse.lecturer,
              status: editingCourse.status
            }
          : course
      ));
      
      toast.success('Course updated successfully!');
      setShowEditForm(false);
      setEditingCourse({
        id: '',
        code: '',
        name: '',
        stream: '',
        credits: '',
        description: '',
        lecturer: '',
        status: 'Active'
      });
    } catch (error) {
      console.error('Error updating course:', error);
      toast.error('Failed to update course');
    }
  };

  const handleDeleteCourse = (course) => {
    if (window.confirm(`Are you sure you want to delete the course "${course.code} - ${course.name}"? This action cannot be undone.`)) {
      try {
        setCourses(prev => prev.filter(c => c.id !== course.id));
        toast.success('Course deleted successfully!');
      } catch (error) {
        console.error('Error deleting course:', error);
        toast.error('Failed to delete course');
      }
    }
  };

  const handleInputChange = (e) => {
    setNewCourse({
      ...newCourse,
      [e.target.name]: e.target.value
    });
  };

  const handleEditInputChange = (e) => {
    setEditingCourse({
      ...editingCourse,
      [e.target.name]: e.target.value
    });
  };

  const handleImportLectures = (course) => {
    setSelectedCourse(course);
    setSelectedLectures([]);
    setShowImportLectures(true);
    fetchAvailableLectures();
  };

  const handleLectureSelection = (lectureId) => {
    setSelectedLectures(prev => {
      if (prev.includes(lectureId)) {
        return prev.filter(id => id !== lectureId);
      } else {
        return [...prev, lectureId];
      }
    });
  };

  const handleImportSubmit = async () => {
    if (!selectedCourse || selectedLectures.length === 0) {
      toast.warning('Please select at least one lecture to import');
      return;
    }

    try {
      // Mock API call to import lectures
      setCourses(prev => prev.map(course => 
        course.id === selectedCourse.id 
          ? { 
              ...course, 
              lectures: [...course.lectures, ...selectedLectures]
            }
          : course
      ));
      
      toast.success(`Successfully imported ${selectedLectures.length} lecture(s) to ${selectedCourse.code}`);
      setShowImportLectures(false);
      setSelectedCourse(null);
      setSelectedLectures([]);
    } catch (error) {
      console.error('Error importing lectures:', error);
      toast.error('Failed to import lectures');
    }
  };

  const handleViewLectures = (course) => {
    // Navigate to course lectures page or open modal
    toast.info(`Viewing lectures for ${course.code}. Total: ${course.lectures.length} lecture(s)`);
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
            <div className="form-grid">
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
            <div className="form-actions">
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

      {showEditForm && (
        <div className="form-container" style={{ marginBottom: '2rem' }}>
          <h3>Edit Course</h3>
          <form onSubmit={handleUpdateCourse}>
            <div className="form-grid">
              <div className="form-group">
                <label className="form-label">Course Code</label>
                <input
                  type="text"
                  name="code"
                  className="form-input"
                  value={editingCourse.code}
                  onChange={handleEditInputChange}
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label">Course Name</label>
                <input
                  type="text"
                  name="name"
                  className="form-input"
                  value={editingCourse.name}
                  onChange={handleEditInputChange}
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label">Stream</label>
                <input
                  type="text"
                  name="stream"
                  className="form-input"
                  value={editingCourse.stream}
                  onChange={handleEditInputChange}
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label">Credits</label>
                <input
                  type="number"
                  name="credits"
                  className="form-input"
                  value={editingCourse.credits}
                  onChange={handleEditInputChange}
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label">Lecturer</label>
                <input
                  type="text"
                  name="lecturer"
                  className="form-input"
                  value={editingCourse.lecturer}
                  onChange={handleEditInputChange}
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label">Status</label>
                <select
                  name="status"
                  className="form-input"
                  value={editingCourse.status}
                  onChange={handleEditInputChange}
                  required
                >
                  <option value="Active">Active</option>
                  <option value="Inactive">Inactive</option>
                </select>
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Description</label>
              <textarea
                name="description"
                className="form-input form-textarea"
                value={editingCourse.description}
                onChange={handleEditInputChange}
                required
              />
            </div>
            <div className="form-actions">
              <button type="submit" className="btn btn-primary">
                Update Course
              </button>
              <button 
                type="button" 
                className="btn btn-secondary"
                onClick={() => setShowEditForm(false)}
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {showImportLectures && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h3>Import Lectures to {selectedCourse?.code}</h3>
              <button 
                className="modal-close"
                onClick={() => setShowImportLectures(false)}
              >
                ×
              </button>
            </div>
            <div className="modal-body">
              {lecturesLoading ? (
                <div className="loading">Loading available lectures...</div>
              ) : (
                <div className="lectures-list">
                  <h4>Available Lectures ({availableLectures.length})</h4>
                  <div className="lectures-grid">
                    {availableLectures.map(lecture => (
                      <div 
                        key={lecture.id}
                        className={`lecture-card ${selectedLectures.includes(lecture.id) ? 'selected' : ''}`}
                        onClick={() => handleLectureSelection(lecture.id)}
                      >
                        <div className="lecture-checkbox">
                          <input
                            type="checkbox"
                            checked={selectedLectures.includes(lecture.id)}
                            onChange={() => handleLectureSelection(lecture.id)}
                          />
                        </div>
                        <div className="lecture-info">
                          <strong>{lecture.id}</strong>
                          <p>{lecture.title}</p>
                          <small>Duration: {lecture.duration} • Category: {lecture.category}</small>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
            <div className="modal-footer">
              <div className="modal-actions">
                <button 
                  className="btn btn-secondary"
                  onClick={() => setShowImportLectures(false)}
                >
                  Cancel
                </button>
                <button 
                  className="btn btn-primary"
                  onClick={handleImportSubmit}
                  disabled={selectedLectures.length === 0}
                >
                  Import Selected ({selectedLectures.length})
                </button>
              </div>
            </div>
          </div>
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
              <th>Lectures</th>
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
                  <span 
                    className="lecture-count"
                    onClick={() => handleViewLectures(course)}
                  >
                    {course.lectures.length} lecture(s)
                  </span>
                </td>
                <td>
                  <span className={`status ${course.status === 'Active' ? 'present' : 'absent'}`}>
                    {course.status}
                  </span>
                </td>
                <td>
                  <div className="action-buttons">
                    <button 
                      className="btn btn-primary" 
                      onClick={() => handleEditCourse(course)}
                    >
                      Edit
                    </button>
                    <button 
                      className="btn btn-danger" 
                      onClick={() => handleDeleteCourse(course)}
                    >
                      Delete
                    </button>
                    <button 
                      className="btn btn-success" 
                      onClick={() => handleImportLectures(course)}
                    >
                      Import Lectures
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        
        {courses.length === 0 && (
          <div className="empty-state">
            No courses found. <button onClick={() => setShowAddForm(true)}>Add your first course</button>
          </div>
        )}
      </div>
    </div>
  );
};

export default PLCourses;