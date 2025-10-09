import React, { useState, useEffect } from 'react';
import api from '../../utils/api';

const PRLClasses = () => {
  const [classes, setClasses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddClass, setShowAddClass] = useState(false);
  const [activities, setActivities] = useState({});
  const [showActivityModal, setShowActivityModal] = useState(false);
  const [selectedClass, setSelectedClass] = useState(null);

  // New class form state
  const [newClass, setNewClass] = useState({
    class_name: '',
    course_code: '',
    course_name: '',
    lecturer: '',
    total_students: '',
    venue: '',
    schedule: '',
    status: 'Active'
  });

  // Activity form state
  const [newActivity, setNewActivity] = useState({
    title: '',
    description: '',
    type: 'assignment',
    due_date: '',
    max_score: '',
    instructions: ''
  });

  useEffect(() => {
    fetchClasses();
  }, []);

  const fetchClasses = async () => {
    try {
      // Mock data for classes in the stream
      const mockClasses = [
        { 
          id: 1, 
          class_name: 'CS101-A', 
          course_code: 'CS101',
          course_name: 'Introduction to Programming',
          lecturer: 'Dr. Smith',
          total_students: 45,
          venue: 'Room 101',
          schedule: 'Mon, Wed 9:00-10:30',
          status: 'Active'
        },
        { 
          id: 2, 
          class_name: 'CS101-B', 
          course_code: 'CS101',
          course_name: 'Introduction to Programming',
          lecturer: 'Dr. Smith',
          total_students: 42,
          venue: 'Room 102',
          schedule: 'Mon, Wed 11:00-12:30',
          status: 'Active'
        },
        { 
          id: 3, 
          class_name: 'CS102-A', 
          course_code: 'CS102',
          course_name: 'Database Systems',
          lecturer: 'Dr. Johnson',
          total_students: 38,
          venue: 'Lab 201',
          schedule: 'Tue, Thu 9:00-10:30',
          status: 'Active'
        },
      ];
      
      // Mock activities data
      const mockActivities = {
        1: [
          {
            id: 1,
            title: 'Programming Assignment 1',
            type: 'assignment',
            due_date: '2024-01-15',
            max_score: 100,
            submissions: 38
          },
          {
            id: 2,
            title: 'Midterm Exam',
            type: 'exam',
            due_date: '2024-02-01',
            max_score: 50,
            submissions: 45
          }
        ],
        2: [
          {
            id: 3,
            title: 'Basic Algorithms',
            type: 'assignment',
            due_date: '2024-01-16',
            max_score: 100,
            submissions: 40
          }
        ]
      };

      setClasses(mockClasses);
      setActivities(mockActivities);
    } catch (error) {
      console.error('Error fetching classes:', error);
      setClasses([]);
      setActivities({});
    } finally {
      setLoading(false);
    }
  };

  const handleAddClass = async (e) => {
    e.preventDefault();
    try {
      // In a real application, you would call your API here
      const classToAdd = {
        ...newClass,
        id: classes.length + 1,
        total_students: parseInt(newClass.total_students)
      };

      setClasses([...classes, classToAdd]);
      setShowAddClass(false);
      setNewClass({
        class_name: '',
        course_code: '',
        course_name: '',
        lecturer: '',
        total_students: '',
        venue: '',
        schedule: '',
        status: 'Active'
      });
    } catch (error) {
      console.error('Error adding class:', error);
    }
  };

  const handleAddActivity = async (e) => {
    e.preventDefault();
    if (!selectedClass) return;

    try {
      const activityToAdd = {
        ...newActivity,
        id: Date.now(), // Simple ID generation
        submissions: 0
      };

      const updatedActivities = {
        ...activities,
        [selectedClass.id]: [
          ...(activities[selectedClass.id] || []),
          activityToAdd
        ]
      };

      setActivities(updatedActivities);
      setShowActivityModal(false);
      setNewActivity({
        title: '',
        description: '',
        type: 'assignment',
        due_date: '',
        max_score: '',
        instructions: ''
      });
    } catch (error) {
      console.error('Error adding activity:', error);
    }
  };

  const openActivityModal = (classItem) => {
    setSelectedClass(classItem);
    setShowActivityModal(true);
  };

  const getClassActivities = (classId) => {
    return activities[classId] || [];
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setNewClass(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleActivityInputChange = (e) => {
    const { name, value } = e.target;
    setNewActivity(prev => ({
      ...prev,
      [name]: value
    }));
  };

  if (loading) {
    return <div className="dashboard-container loading">Loading classes...</div>;
  }

  return (
    <div className="dashboard-container">
      <div className="dashboard-header">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h1 className="dashboard-title">PRL - Classes</h1>
            <p className="dashboard-subtitle">
              Manage and monitor all classes in your academic stream
            </p>
          </div>
          <button 
            className="btn btn-primary"
            onClick={() => setShowAddClass(true)}
          >
            Add New Class
          </button>
        </div>
      </div>

      <div className="table-container">
        <table className="data-table">
          <thead>
            <tr>
              <th>Class Name</th>
              <th>Course Code</th>
              <th>Course Name</th>
              <th>Lecturer</th>
              <th>Students</th>
              <th>Venue</th>
              <th>Schedule</th>
              <th>Activities</th>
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
                <td>{classItem.lecturer}</td>
                <td>{classItem.total_students}</td>
                <td>{classItem.venue}</td>
                <td>{classItem.schedule}</td>
                <td>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                    {getClassActivities(classItem.id).map(activity => (
                      <span 
                        key={activity.id}
                        className="activity-badge"
                        style={{
                          background: '#e8f4fd',
                          color: '#0369a1',
                          padding: '0.25rem 0.5rem',
                          borderRadius: '4px',
                          fontSize: '0.75rem',
                          fontWeight: '500'
                        }}
                      >
                        {activity.title}
                      </span>
                    ))}
                    {getClassActivities(classItem.id).length === 0 && (
                      <span style={{ color: '#6b7280', fontSize: '0.875rem' }}>
                        No activities
                      </span>
                    )}
                  </div>
                </td>
                <td>
                  <span className={`status ${classItem.status === 'Active' ? 'present' : 'absent'}`}>
                    {classItem.status}
                  </span>
                </td>
                <td>
                  <div style={{ display: 'flex', gap: '0.5rem', flexDirection: 'column' }}>
                    <button 
                      className="btn btn-primary" 
                      style={{ padding: '0.25rem 0.5rem', fontSize: '0.875rem' }}
                      onClick={() => openActivityModal(classItem)}
                    >
                      Add Activity
                    </button>
                    <div style={{ display: 'flex', gap: '0.25rem' }}>
                      <button className="btn btn-secondary" style={{ padding: '0.25rem 0.5rem', fontSize: '0.75rem', flex: 1 }}>
                        View
                      </button>
                      <button className="btn btn-secondary" style={{ padding: '0.25rem 0.5rem', fontSize: '0.75rem', flex: 1 }}>
                        Reports
                      </button>
                    </div>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        
        {classes.length === 0 && (
          <div style={{ textAlign: 'center', padding: '2rem', color: '#6b7280' }}>
            No classes found in your stream.
          </div>
        )}
      </div>

      {/* Add Class Modal */}
      {showAddClass && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h3>Add New Class</h3>
              <button 
                className="modal-close"
                onClick={() => setShowAddClass(false)}
              >
                ×
              </button>
            </div>
            <form onSubmit={handleAddClass}>
              <div className="form-grid">
                <div className="form-group">
                  <label>Class Name *</label>
                  <input
                    type="text"
                    name="class_name"
                    value={newClass.class_name}
                    onChange={handleInputChange}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Course Code *</label>
                  <input
                    type="text"
                    name="course_code"
                    value={newClass.course_code}
                    onChange={handleInputChange}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Course Name *</label>
                  <input
                    type="text"
                    name="course_name"
                    value={newClass.course_name}
                    onChange={handleInputChange}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Lecturer *</label>
                  <input
                    type="text"
                    name="lecturer"
                    value={newClass.lecturer}
                    onChange={handleInputChange}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Total Students *</label>
                  <input
                    type="number"
                    name="total_students"
                    value={newClass.total_students}
                    onChange={handleInputChange}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Venue *</label>
                  <input
                    type="text"
                    name="venue"
                    value={newClass.venue}
                    onChange={handleInputChange}
                    required
                  />
                </div>
                <div className="form-group full-width">
                  <label>Schedule *</label>
                  <input
                    type="text"
                    name="schedule"
                    value={newClass.schedule}
                    onChange={handleInputChange}
                    placeholder="e.g., Mon, Wed 9:00-10:30"
                    required
                  />
                </div>
              </div>
              <div className="modal-actions">
                <button type="button" className="btn btn-secondary" onClick={() => setShowAddClass(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  Add Class
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Activity Modal */}
      {showActivityModal && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h3>Add Activity - {selectedClass?.class_name}</h3>
              <button 
                className="modal-close"
                onClick={() => setShowActivityModal(false)}
              >
                ×
              </button>
            </div>
            <form onSubmit={handleAddActivity}>
              <div className="form-grid">
                <div className="form-group">
                  <label>Activity Title *</label>
                  <input
                    type="text"
                    name="title"
                    value={newActivity.title}
                    onChange={handleActivityInputChange}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Activity Type *</label>
                  <select
                    name="type"
                    value={newActivity.type}
                    onChange={handleActivityInputChange}
                    required
                  >
                    <option value="assignment">Assignment</option>
                    <option value="exam">Exam</option>
                    <option value="quiz">Quiz</option>
                    <option value="project">Project</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Due Date *</label>
                  <input
                    type="date"
                    name="due_date"
                    value={newActivity.due_date}
                    onChange={handleActivityInputChange}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Max Score *</label>
                  <input
                    type="number"
                    name="max_score"
                    value={newActivity.max_score}
                    onChange={handleActivityInputChange}
                    required
                  />
                </div>
                <div className="form-group full-width">
                  <label>Description</label>
                  <textarea
                    name="description"
                    value={newActivity.description}
                    onChange={handleActivityInputChange}
                    rows="3"
                  />
                </div>
                <div className="form-group full-width">
                  <label>Instructions</label>
                  <textarea
                    name="instructions"
                    value={newActivity.instructions}
                    onChange={handleActivityInputChange}
                    rows="3"
                  />
                </div>
              </div>
              <div className="modal-actions">
                <button type="button" className="btn btn-secondary" onClick={() => setShowActivityModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  Add Activity
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default PRLClasses;