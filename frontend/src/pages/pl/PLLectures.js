import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import api from '../../utils/api';

const PLLectures = () => {
  const [lecturers, setLecturers] = useState([]);
  const [showAssignForm, setShowAssignForm] = useState(false);
  const [assignmentData, setAssignmentData] = useState({
    lecturer: '',
    course: '',
    class_name: '',
    schedule: ''
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchLecturers();
  }, []);

  const fetchLecturers = async () => {
    try {
      // Mock data for lecturers
      const mockLecturers = [
        { 
          id: 1, 
          name: 'Dr. Smith', 
          email: 'smith@luct.ac.za',
          stream: 'Computer Science',
          assigned_courses: ['CS101', 'CS201'],
          total_classes: 3,
          status: 'Active'
        },
        { 
          id: 2, 
          name: 'Dr. Johnson', 
          email: 'johnson@luct.ac.za',
          stream: 'Computer Science',
          assigned_courses: ['CS102'],
          total_classes: 2,
          status: 'Active'
        },
        { 
          id: 3, 
          name: 'Dr. Davis', 
          email: 'davis@luct.ac.za',
          stream: 'Information Technology',
          assigned_courses: ['IT101', 'IT201'],
          total_classes: 3,
          status: 'Active'
        },
      ];
      setLecturers(mockLecturers);
    } catch (error) {
      console.error('Error fetching lecturers:', error);
      setLecturers([]);
    } finally {
      setLoading(false);
    }
  };

  const handleAssignLecture = async (e) => {
    e.preventDefault();
    try {
      // In real app, this would be an API call
      console.log('Assigning lecture:', assignmentData);
      toast.success('Lecture assigned successfully!');
      setShowAssignForm(false);
      setAssignmentData({
        lecturer: '',
        course: '',
        class_name: '',
        schedule: ''
      });
    } catch (error) {
      console.error('Error assigning lecture:', error);
      toast.error('Failed to assign lecture');
    }
  };

  const handleInputChange = (e) => {
    setAssignmentData({
      ...assignmentData,
      [e.target.name]: e.target.value
    });
  };

  if (loading) {
    return <div className="dashboard-container loading">Loading lecturers...</div>;
  }

  return (
    <div className="dashboard-container">
      <div className="dashboard-header">
        <h1 className="dashboard-title">Program Leader - Lectures</h1>
        <p className="dashboard-subtitle">
          Manage lecturer assignments and teaching schedules
        </p>
        <button 
          className="btn btn-primary"
          onClick={() => setShowAssignForm(true)}
        >
          + Assign Lecture
        </button>
      </div>

      {showAssignForm && (
        <div className="form-container" style={{ marginBottom: '2rem' }}>
          <h3>Assign New Lecture</h3>
          <form onSubmit={handleAssignLecture}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div className="form-group">
                <label className="form-label">Lecturer</label>
                <select
                  name="lecturer"
                  className="form-select"
                  value={assignmentData.lecturer}
                  onChange={handleInputChange}
                  required
                >
                  <option value="">Select Lecturer</option>
                  {lecturers.map(lecturer => (
                    <option key={lecturer.id} value={lecturer.name}>
                      {lecturer.name} ({lecturer.stream})
                    </option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Course</label>
                <input
                  type="text"
                  name="course"
                  className="form-input"
                  value={assignmentData.course}
                  onChange={handleInputChange}
                  placeholder="e.g., CS101"
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label">Class Name</label>
                <input
                  type="text"
                  name="class_name"
                  className="form-input"
                  value={assignmentData.class_name}
                  onChange={handleInputChange}
                  placeholder="e.g., CS101-A"
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label">Schedule</label>
                <input
                  type="text"
                  name="schedule"
                  className="form-input"
                  value={assignmentData.schedule}
                  onChange={handleInputChange}
                  placeholder="e.g., Mon, Wed 9:00-10:30"
                  required
                />
              </div>
            </div>
            <div style={{ display: 'flex', gap: '1rem', marginTop: '1.5rem' }}>
              <button type="submit" className="btn btn-primary">
                Assign Lecture
              </button>
              <button 
                type="button" 
                className="btn btn-secondary"
                onClick={() => setShowAssignForm(false)}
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
              <th>Lecturer</th>
              <th>Email</th>
              <th>Stream</th>
              <th>Assigned Courses</th>
              <th>Total Classes</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {lecturers.map(lecturer => (
              <tr key={lecturer.id}>
                <td>{lecturer.name}</td>
                <td>{lecturer.email}</td>
                <td>{lecturer.stream}</td>
                <td>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.25rem' }}>
                    {lecturer.assigned_courses.map((course, index) => (
                      <span 
                        key={index}
                        style={{
                          background: '#e5e7eb',
                          padding: '0.25rem 0.5rem',
                          borderRadius: '0.375rem',
                          fontSize: '0.875rem'
                        }}
                      >
                        {course}
                      </span>
                    ))}
                  </div>
                </td>
                <td>{lecturer.total_classes}</td>
                <td>
                  <span className={`status ${lecturer.status === 'Active' ? 'present' : 'absent'}`}>
                    {lecturer.status}
                  </span>
                </td>
                <td>
                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <button className="btn btn-primary" style={{ padding: '0.25rem 0.5rem', fontSize: '0.875rem' }}>
                      View Schedule
                    </button>
                    <button className="btn btn-secondary" style={{ padding: '0.25rem 0.5rem', fontSize: '0.875rem' }}>
                      Edit
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        
        {lecturers.length === 0 && (
          <div style={{ textAlign: 'center', padding: '2rem', color: '#6b7280' }}>
            No lecturers found.
          </div>
        )}
      </div>
    </div>
  );
};

export default PLLectures;