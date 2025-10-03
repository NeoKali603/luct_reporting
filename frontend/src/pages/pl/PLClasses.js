import React, { useState, useEffect } from 'react';
import api from '../../utils/api';

const PLClasses = () => {
  const [classes, setClasses] = useState([]);
  const [loading, setLoading] = useState(true);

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
          status: 'Active'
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
          status: 'Active'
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
          status: 'Active'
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
                    <button className="btn btn-primary" style={{ padding: '0.25rem 0.5rem', fontSize: '0.875rem' }}>
                      View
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
        
        {classes.length === 0 && (
          <div style={{ textAlign: 'center', padding: '2rem', color: '#6b7280' }}>
            No classes found in the program.
          </div>
        )}
      </div>
    </div>
  );
};

export default PLClasses;