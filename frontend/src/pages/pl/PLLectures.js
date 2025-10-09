import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import api from '../../utils/api';
import './PLLectures.css';

const PLLectures = () => {
  const [lecturers, setLecturers] = useState([]);
  const [showAssignForm, setShowAssignForm] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [selectedLecturer, setSelectedLecturer] = useState(null);
  const [assignmentData, setAssignmentData] = useState({
    lecturer: '',
    course: '',
    class_name: '',
    schedule: ''
  });
  const [editForm, setEditForm] = useState({
    name: '',
    email: '',
    stream: '',
    status: 'Active'
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchLecturers();
  }, []);

  const fetchLecturers = async () => {
    try {
      // Mock data for lecturers with detailed lecture assignments
      const mockLecturers = [
        { 
          id: 1, 
          name: 'Dr. Smith', 
          email: 'smith@luct.ac.za',
          stream: 'Computer Science',
          assigned_courses: ['CS101', 'CS201'],
          total_classes: 3,
          status: 'Active',
          lectures: [
            { id: 1, course: 'CS101', class_name: 'CS101-A', schedule: 'Mon, Wed 9:00-10:30', venue: 'Room 101' },
            { id: 2, course: 'CS101', class_name: 'CS101-B', schedule: 'Tue, Thu 9:00-10:30', venue: 'Room 102' },
            { id: 3, course: 'CS201', class_name: 'CS201-A', schedule: 'Mon, Wed 14:00-15:30', venue: 'Room 201' }
          ]
        },
        { 
          id: 2, 
          name: 'Dr. Johnson', 
          email: 'johnson@luct.ac.za',
          stream: 'Computer Science',
          assigned_courses: ['CS102'],
          total_classes: 2,
          status: 'Active',
          lectures: [
            { id: 4, course: 'CS102', class_name: 'CS102-A', schedule: 'Mon, Wed 11:00-12:30', venue: 'Room 103' },
            { id: 5, course: 'CS102', class_name: 'CS102-B', schedule: 'Tue, Thu 11:00-12:30', venue: 'Room 104' }
          ]
        },
        { 
          id: 3, 
          name: 'Dr. Davis', 
          email: 'davis@luct.ac.za',
          stream: 'Information Technology',
          assigned_courses: ['IT101', 'IT201'],
          total_classes: 3,
          status: 'Active',
          lectures: [
            { id: 6, course: 'IT101', class_name: 'IT101-A', schedule: 'Mon, Wed 9:00-10:30', venue: 'Room 301' },
            { id: 7, course: 'IT101', class_name: 'IT101-B', schedule: 'Tue, Thu 9:00-10:30', venue: 'Room 302' },
            { id: 8, course: 'IT201', class_name: 'IT201-A', schedule: 'Mon, Wed 14:00-15:30', venue: 'Room 303' }
          ]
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
      const newLecture = {
        id: Date.now(), // Temporary ID
        course: assignmentData.course,
        class_name: assignmentData.class_name,
        schedule: assignmentData.schedule,
        venue: 'To be assigned' // Default venue
      };

      // Find the lecturer and add the new lecture
      setLecturers(prev => prev.map(lecturer => 
        lecturer.name === assignmentData.lecturer 
          ? {
              ...lecturer,
              lectures: [...lecturer.lectures, newLecture],
              assigned_courses: lecturer.assigned_courses.includes(assignmentData.course) 
                ? lecturer.assigned_courses 
                : [...lecturer.assigned_courses, assignmentData.course],
              total_classes: lecturer.total_classes + 1
            }
          : lecturer
      ));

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

  const handleEditLecturer = (lecturer) => {
    setSelectedLecturer(lecturer);
    setEditForm({
      name: lecturer.name,
      email: lecturer.email,
      stream: lecturer.stream,
      status: lecturer.status
    });
    setShowEditModal(true);
  };

  const handleEditSubmit = (e) => {
    e.preventDefault();
    setLecturers(prev => prev.map(lecturer => 
      lecturer.id === selectedLecturer.id 
        ? { ...lecturer, ...editForm }
        : lecturer
    ));
    toast.success('Lecturer updated successfully!');
    setShowEditModal(false);
    setSelectedLecturer(null);
  };

  const handleDeleteLecturer = (lecturer) => {
    setSelectedLecturer(lecturer);
    setShowDeleteModal(true);
  };

  const confirmDelete = () => {
    setLecturers(prev => prev.filter(lecturer => lecturer.id !== selectedLecturer.id));
    toast.success('Lecturer deleted successfully!');
    setShowDeleteModal(false);
    setSelectedLecturer(null);
  };

  const handleDeleteLecture = (lecturerId, lectureId) => {
    setLecturers(prev => prev.map(lecturer => 
      lecturer.id === lecturerId 
        ? {
            ...lecturer,
            lectures: lecturer.lectures.filter(lecture => lecture.id !== lectureId),
            total_classes: lecturer.total_classes - 1,
            assigned_courses: Array.from(new Set(
              lecturer.lectures
                .filter(lecture => lecture.id !== lectureId)
                .map(lecture => lecture.course)
            ))
          }
        : lecturer
    ));
    toast.success('Lecture deleted successfully!');
  };

  const handleInputChange = (e) => {
    setAssignmentData({
      ...assignmentData,
      [e.target.name]: e.target.value
    });
  };

  const handleEditInputChange = (e) => {
    setEditForm({
      ...editForm,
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
            <div className="form-grid">
              <div className="form-group">
                <label className="form-label">Lecturer</label>
                <select
                  name="lecturer"
                  className="form-input"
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
            <div className="form-actions">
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
                <td>
                  <div className="lecturer-info">
                    <strong>{lecturer.name}</strong>
                    <div className="lecture-details">
                      {lecturer.lectures.map(lecture => (
                        <div key={lecture.id} className="lecture-item">
                          <span>{lecture.class_name}</span>
                          <span className="schedule">{lecture.schedule}</span>
                          <button 
                            className="btn btn-danger btn-sm"
                            onClick={() => handleDeleteLecture(lecturer.id, lecture.id)}
                            title="Delete Lecture"
                          >
                            ×
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                </td>
                <td>{lecturer.email}</td>
                <td>{lecturer.stream}</td>
                <td>
                  <div className="courses-list">
                    {lecturer.assigned_courses.map((course, index) => (
                      <span key={index} className="course-tag">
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
                  <div className="action-buttons">
                    <button 
                      className="btn btn-primary" 
                      onClick={() => handleEditLecturer(lecturer)}
                    >
                      Edit
                    </button>
                    <button 
                      className="btn btn-danger" 
                      onClick={() => handleDeleteLecturer(lecturer)}
                    >
                      Delete
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        
        {lecturers.length === 0 && (
          <div className="empty-state">
            No lecturers found. <button onClick={() => setShowAssignForm(true)}>Assign your first lecture</button>
          </div>
        )}
      </div>

      {/* Edit Lecturer Modal */}
      {showEditModal && selectedLecturer && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h3>Edit Lecturer - {selectedLecturer.name}</h3>
              <button 
                className="modal-close"
                onClick={() => setShowEditModal(false)}
              >
                ×
              </button>
            </div>
            <div className="modal-body">
              <form onSubmit={handleEditSubmit}>
                <div className="form-grid">
                  <div className="form-group">
                    <label className="form-label">Name</label>
                    <input
                      type="text"
                      name="name"
                      className="form-input"
                      value={editForm.name}
                      onChange={handleEditInputChange}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Email</label>
                    <input
                      type="email"
                      name="email"
                      className="form-input"
                      value={editForm.email}
                      onChange={handleEditInputChange}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Stream</label>
                    <select
                      name="stream"
                      className="form-input"
                      value={editForm.stream}
                      onChange={handleEditInputChange}
                      required
                    >
                      <option value="Computer Science">Computer Science</option>
                      <option value="Information Technology">Information Technology</option>
                      <option value="Software Engineering">Software Engineering</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Status</label>
                    <select
                      name="status"
                      className="form-input"
                      value={editForm.status}
                      onChange={handleEditInputChange}
                      required
                    >
                      <option value="Active">Active</option>
                      <option value="Inactive">Inactive</option>
                    </select>
                  </div>
                </div>
                <div className="modal-footer">
                  <button 
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => setShowEditModal(false)}
                  >
                    Cancel
                  </button>
                  <button 
                    type="submit"
                    className="btn btn-primary"
                  >
                    Update Lecturer
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {showDeleteModal && selectedLecturer && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h3>Delete Lecturer</h3>
              <button 
                className="modal-close"
                onClick={() => setShowDeleteModal(false)}
              >
                ×
              </button>
            </div>
            <div className="modal-body">
              <div className="delete-confirmation">
                <p>Are you sure you want to delete <strong>{selectedLecturer.name}</strong>?</p>
                <p className="warning-text">
                  This action will remove all assigned lectures and cannot be undone.
                </p>
                <div className="lecturer-details">
                  <p><strong>Email:</strong> {selectedLecturer.email}</p>
                  <p><strong>Stream:</strong> {selectedLecturer.stream}</p>
                  <p><strong>Assigned Classes:</strong> {selectedLecturer.total_classes}</p>
                </div>
              </div>
            </div>
            <div className="modal-footer">
              <button 
                className="btn btn-secondary"
                onClick={() => setShowDeleteModal(false)}
              >
                Cancel
              </button>
              <button 
                className="btn btn-danger"
                onClick={confirmDelete}
              >
                Delete Lecturer
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PLLectures;