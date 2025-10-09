import React, { useState, useEffect } from 'react';
import api from '../../utils/api';
import './PLClasses.css';

const PLClasses = () => {
  const [classes, setClasses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showViewModal, setShowViewModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedClass, setSelectedClass] = useState(null);
  const [editForm, setEditForm] = useState({
    class_name: '',
    course_code: '',
    course_name: '',
    stream: '',
    lecturer: '',
    total_students: '',
    venue: '',
    schedule: '',
    status: 'Active'
  });
  const [addForm, setAddForm] = useState({
    class_name: '',
    course_code: '',
    course_name: '',
    stream: 'Computer Science',
    lecturer: '',
    total_students: '',
    venue: '',
    schedule: '',
    status: 'Active'
  });

  useEffect(() => {
    fetchClasses();
  }, []);

  const fetchClasses = async () => {
    try {
      // Mock data for all classes in the program
      const mockClasses = [
        { 
          id: 1, 
          class_name: 'CS101-A', 
          course_code: 'CS101',
          course_name: 'Introduction to Programming',
          stream: 'Computer Science',
          lecturer: 'Dr. Smith',
          total_students: 45,
          venue: 'Room 101',
          schedule: 'Mon, Wed 9:00-10:30',
          status: 'Active',
          details: {
            enrolled_students: [
              { id: 1, name: 'John Doe', student_id: 'S001', attendance: 95 },
              { id: 2, name: 'Jane Smith', student_id: 'S002', attendance: 88 },
              { id: 3, name: 'Mike Johnson', student_id: 'S003', attendance: 92 }
            ],
            assignments: [
              { name: 'Programming Basics', due_date: '2024-02-15', submissions: 42 },
              { name: 'Variables Exercise', due_date: '2024-02-22', submissions: 40 }
            ],
            resources: ['Syllabus.pdf', 'Lecture1.pptx', 'Tutorial1.pdf'],
            attendance_rate: 89,
            average_grade: 78
          }
        },
        { 
          id: 2, 
          class_name: 'IT101-A', 
          course_code: 'IT101',
          course_name: 'IT Fundamentals',
          stream: 'Information Technology',
          lecturer: 'Dr. Davis',
          total_students: 38,
          venue: 'Room 201',
          schedule: 'Tue, Thu 9:00-10:30',
          status: 'Active',
          details: {
            enrolled_students: [
              { id: 1, name: 'Sarah Wilson', student_id: 'S004', attendance: 91 },
              { id: 2, name: 'Tom Brown', student_id: 'S005', attendance: 85 },
              { id: 3, name: 'Emma Davis', student_id: 'S006', attendance: 94 }
            ],
            assignments: [
              { name: 'Network Basics', due_date: '2024-02-16', submissions: 35 },
              { name: 'Hardware Quiz', due_date: '2024-02-23', submissions: 36 }
            ],
            resources: ['Course Outline.pdf', 'Week1-Materials.zip'],
            attendance_rate: 86,
            average_grade: 82
          }
        },
        { 
          id: 3, 
          class_name: 'SE101-A', 
          course_code: 'SE101',
          course_name: 'Software Engineering Principles',
          stream: 'Software Engineering',
          lecturer: 'Dr. Wilson',
          total_students: 42,
          venue: 'Room 301',
          schedule: 'Mon, Wed 14:00-15:30',
          status: 'Active',
          details: {
            enrolled_students: [
              { id: 1, name: 'Alex Chen', student_id: 'S007', attendance: 96 },
              { id: 2, name: 'Lisa Wang', student_id: 'S008', attendance: 89 },
              { id: 3, name: 'David Kim', student_id: 'S009', attendance: 93 }
            ],
            assignments: [
              { name: 'SDLC Analysis', due_date: '2024-02-18', submissions: 39 },
              { name: 'Requirements Doc', due_date: '2024-02-25', submissions: 38 }
            ],
            resources: ['SE-Principles.pdf', 'Case-Study.docx'],
            attendance_rate: 91,
            average_grade: 85
          }
        },
      ];
      setClasses(mockClasses);
    } catch (error) {
      console.error('Error fetching classes:', error);
      setClasses([]);
    } finally {
      setLoading(false);
    }
  };

  const handleViewClass = (classItem) => {
    setSelectedClass(classItem);
    setShowViewModal(true);
  };

  const handleEditClass = (classItem) => {
    setSelectedClass(classItem);
    setEditForm({
      class_name: classItem.class_name,
      course_code: classItem.course_code,
      course_name: classItem.course_name,
      stream: classItem.stream,
      lecturer: classItem.lecturer,
      total_students: classItem.total_students,
      venue: classItem.venue,
      schedule: classItem.schedule,
      status: classItem.status
    });
    setShowEditModal(true);
  };

  const handleAddClass = () => {
    setAddForm({
      class_name: '',
      course_code: '',
      course_name: '',
      stream: 'Computer Science',
      lecturer: '',
      total_students: '',
      venue: '',
      schedule: '',
      status: 'Active'
    });
    setShowAddModal(true);
  };

  const handleEditSubmit = (e) => {
    e.preventDefault();
    // Update the class in the state
    setClasses(prev => prev.map(cls => 
      cls.id === selectedClass.id 
        ? { ...cls, ...editForm }
        : cls
    ));
    setShowEditModal(false);
    setSelectedClass(null);
  };

  const handleAddSubmit = (e) => {
    e.preventDefault();
    // Create new class with mock details
    const newClass = {
      id: classes.length + 1,
      ...addForm,
      details: {
        enrolled_students: [],
        assignments: [],
        resources: [],
        attendance_rate: 0,
        average_grade: 0
      }
    };
    
    setClasses(prev => [...prev, newClass]);
    setShowAddModal(false);
  };

  const handleInputChange = (e) => {
    setEditForm({
      ...editForm,
      [e.target.name]: e.target.value
    });
  };

  const handleAddInputChange = (e) => {
    setAddForm({
      ...addForm,
      [e.target.name]: e.target.value
    });
  };

  if (loading) {
    return <div className="dashboard-container loading">Loading classes...</div>;
  }

  return (
    <div className="dashboard-container">
      <div className="dashboard-header">
        <h1 className="dashboard-title">Program Leader - Classes</h1>
        <p className="dashboard-subtitle">
          Manage all classes and scheduling within your program
        </p>
        <button 
          className="btn btn-primary"
          onClick={handleAddClass}
        >
          + Add New Class
        </button>
      </div>

      <div className="table-container">
        <table className="data-table">
          <thead>
            <tr>
              <th>Class Name</th>
              <th>Course Code</th>
              <th>Course Name</th>
              <th>Stream</th>
              <th>Lecturer</th>
              <th>Students</th>
              <th>Venue</th>
              <th>Schedule</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {classes.map(classItem => (
              <tr key={classItem.id}>
                <td>{classItem.class_name}</td>
                <td>{classItem.course_code}</td>
                <td>{classItem.course_name}</td>
                <td>{classItem.stream}</td>
                <td>{classItem.lecturer}</td>
                <td>{classItem.total_students}</td>
                <td>{classItem.venue}</td>
                <td>{classItem.schedule}</td>
                <td>
                  <span className={`status ${classItem.status === 'Active' ? 'present' : 'absent'}`}>
                    {classItem.status}
                  </span>
                </td>
                <td>
                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <button 
                      className="btn btn-primary" 
                      style={{ padding: '0.25rem 0.5rem', fontSize: '0.875rem' }}
                      onClick={() => handleViewClass(classItem)}
                    >
                      View
                    </button>
                    <button 
                      className="btn btn-secondary" 
                      style={{ padding: '0.25rem 0.5rem', fontSize: '0.875rem' }}
                      onClick={() => handleEditClass(classItem)}
                    >
                      Edit
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        
        {classes.length === 0 && (
          <div style={{ textAlign: 'center', padding: '2rem', color: '#6b7280' }}>
            No classes found in the program. <button onClick={handleAddClass}>Add your first class</button>
          </div>
        )}
      </div>

      {/* View Class Modal */}
      {showViewModal && selectedClass && (
        <div className="modal-overlay">
          <div className="modal-content large-modal">
            <div className="modal-header">
              <h3>{selectedClass.class_name} - Class Details</h3>
              <button 
                className="modal-close"
                onClick={() => setShowViewModal(false)}
              >
                ×
              </button>
            </div>
            <div className="modal-body">
              <div className="details-section">
                <h4>Basic Information</h4>
                <div className="info-grid">
                  <div className="info-item">
                    <strong>Class Name:</strong>
                    <span>{selectedClass.class_name}</span>
                  </div>
                  <div className="info-item">
                    <strong>Course Code:</strong>
                    <span>{selectedClass.course_code}</span>
                  </div>
                  <div className="info-item">
                    <strong>Course Name:</strong>
                    <span>{selectedClass.course_name}</span>
                  </div>
                  <div className="info-item">
                    <strong>Stream:</strong>
                    <span>{selectedClass.stream}</span>
                  </div>
                  <div className="info-item">
                    <strong>Lecturer:</strong>
                    <span>{selectedClass.lecturer}</span>
                  </div>
                  <div className="info-item">
                    <strong>Total Students:</strong>
                    <span>{selectedClass.total_students}</span>
                  </div>
                  <div className="info-item">
                    <strong>Venue:</strong>
                    <span>{selectedClass.venue}</span>
                  </div>
                  <div className="info-item">
                    <strong>Schedule:</strong>
                    <span>{selectedClass.schedule}</span>
                  </div>
                  <div className="info-item">
                    <strong>Status:</strong>
                    <span className={`status ${selectedClass.status === 'Active' ? 'present' : 'absent'}`}>
                      {selectedClass.status}
                    </span>
                  </div>
                </div>
              </div>

              <div className="details-section">
                <h4>Class Performance</h4>
                <div className="performance-grid">
                  <div className="performance-item">
                    <strong>Attendance Rate:</strong>
                    <span>{selectedClass.details.attendance_rate}%</span>
                  </div>
                  <div className="performance-item">
                    <strong>Average Grade:</strong>
                    <span>{selectedClass.details.average_grade}%</span>
                  </div>
                </div>
              </div>

              <div className="details-section">
                <h4>Enrolled Students (Sample)</h4>
                <table className="details-table">
                  <thead>
                    <tr>
                      <th>Student ID</th>
                      <th>Name</th>
                      <th>Attendance</th>
                    </tr>
                  </thead>
                  <tbody>
                    {selectedClass.details.enrolled_students.map(student => (
                      <tr key={student.id}>
                        <td>{student.student_id}</td>
                        <td>{student.name}</td>
                        <td>{student.attendance}%</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="details-section">
                <h4>Assignments</h4>
                <div className="assignments-list">
                  {selectedClass.details.assignments.map((assignment, index) => (
                    <div key={index} className="assignment-item">
                      <div className="assignment-name">{assignment.name}</div>
                      <div className="assignment-details">
                        <span>Due: {new Date(assignment.due_date).toLocaleDateString()}</span>
                        <span>Submissions: {assignment.submissions}/{selectedClass.total_students}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="details-section">
                <h4>Resources</h4>
                <div className="resources-list">
                  {selectedClass.details.resources.map((resource, index) => (
                    <div key={index} className="resource-item">
                      📄 {resource}
                    </div>
                  ))}
                </div>
              </div>
            </div>
            <div className="modal-footer">
              <button 
                className="btn btn-primary"
                onClick={() => setShowViewModal(false)}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Class Modal */}
      {showEditModal && selectedClass && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h3>Edit Class - {selectedClass.class_name}</h3>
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
                    <label className="form-label">Class Name</label>
                    <input
                      type="text"
                      name="class_name"
                      className="form-input"
                      value={editForm.class_name}
                      onChange={handleInputChange}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Course Code</label>
                    <input
                      type="text"
                      name="course_code"
                      className="form-input"
                      value={editForm.course_code}
                      onChange={handleInputChange}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Course Name</label>
                    <input
                      type="text"
                      name="course_name"
                      className="form-input"
                      value={editForm.course_name}
                      onChange={handleInputChange}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Stream</label>
                    <select
                      name="stream"
                      className="form-input"
                      value={editForm.stream}
                      onChange={handleInputChange}
                      required
                    >
                      <option value="Computer Science">Computer Science</option>
                      <option value="Information Technology">Information Technology</option>
                      <option value="Software Engineering">Software Engineering</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Lecturer</label>
                    <input
                      type="text"
                      name="lecturer"
                      className="form-input"
                      value={editForm.lecturer}
                      onChange={handleInputChange}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Total Students</label>
                    <input
                      type="number"
                      name="total_students"
                      className="form-input"
                      value={editForm.total_students}
                      onChange={handleInputChange}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Venue</label>
                    <input
                      type="text"
                      name="venue"
                      className="form-input"
                      value={editForm.venue}
                      onChange={handleInputChange}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Schedule</label>
                    <input
                      type="text"
                      name="schedule"
                      className="form-input"
                      value={editForm.schedule}
                      onChange={handleInputChange}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Status</label>
                    <select
                      name="status"
                      className="form-input"
                      value={editForm.status}
                      onChange={handleInputChange}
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
                    Update Class
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Add Class Modal */}
      {showAddModal && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h3>Add New Class</h3>
              <button 
                className="modal-close"
                onClick={() => setShowAddModal(false)}
              >
                ×
              </button>
            </div>
            <div className="modal-body">
              <form onSubmit={handleAddSubmit}>
                <div className="form-grid">
                  <div className="form-group">
                    <label className="form-label">Class Name</label>
                    <input
                      type="text"
                      name="class_name"
                      className="form-input"
                      value={addForm.class_name}
                      onChange={handleAddInputChange}
                      placeholder="e.g., CS101-A"
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Course Code</label>
                    <input
                      type="text"
                      name="course_code"
                      className="form-input"
                      value={addForm.course_code}
                      onChange={handleAddInputChange}
                      placeholder="e.g., CS101"
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Course Name</label>
                    <input
                      type="text"
                      name="course_name"
                      className="form-input"
                      value={addForm.course_name}
                      onChange={handleAddInputChange}
                      placeholder="e.g., Introduction to Programming"
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Stream</label>
                    <select
                      name="stream"
                      className="form-input"
                      value={addForm.stream}
                      onChange={handleAddInputChange}
                      required
                    >
                      <option value="Computer Science">Computer Science</option>
                      <option value="Information Technology">Information Technology</option>
                      <option value="Software Engineering">Software Engineering</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Lecturer</label>
                    <input
                      type="text"
                      name="lecturer"
                      className="form-input"
                      value={addForm.lecturer}
                      onChange={handleAddInputChange}
                      placeholder="e.g., Dr. Smith"
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Total Students</label>
                    <input
                      type="number"
                      name="total_students"
                      className="form-input"
                      value={addForm.total_students}
                      onChange={handleAddInputChange}
                      placeholder="e.g., 45"
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Venue</label>
                    <input
                      type="text"
                      name="venue"
                      className="form-input"
                      value={addForm.venue}
                      onChange={handleAddInputChange}
                      placeholder="e.g., Room 101"
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Schedule</label>
                    <input
                      type="text"
                      name="schedule"
                      className="form-input"
                      value={addForm.schedule}
                      onChange={handleAddInputChange}
                      placeholder="e.g., Mon, Wed 9:00-10:30"
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Status</label>
                    <select
                      name="status"
                      className="form-input"
                      value={addForm.status}
                      onChange={handleAddInputChange}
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
                    onClick={() => setShowAddModal(false)}
                  >
                    Cancel
                  </button>
                  <button 
                    type="submit"
                    className="btn btn-primary"
                  >
                    Add Class
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PLClasses;