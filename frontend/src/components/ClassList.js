import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import api from '../utils/api';

const ClassList = () => {
  const [classes, setClasses] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchClasses();
  }, []);

  const fetchClasses = async () => {
    try {
      const response = await api.get('/classes');
      setClasses(response.data.classes);
    } catch (error) {
      console.error('Error fetching classes:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="dashboard-container">Loading classes...</div>;
  }

  return (
    <div className="dashboard-container">
      <div className="dashboard-header">
        <h1 className="dashboard-title">Class Management</h1>
        <p className="dashboard-subtitle">View and manage all classes</p>
      </div>

      <div className="table-container">
        <table className="data-table">
          <thead>
            <tr>
              <th>Class Name</th>
              <th>Course Code</th>
              <th>Course Name</th>
              <th>Faculty</th>
              <th>Lecturer</th>
              <th>Total Students</th>
              <th>Venue</th>
              <th>Scheduled Time</th>
            </tr>
          </thead>
          <tbody>
            {classes.map(classItem => (
              <tr key={classItem.id}>
                <td>{classItem.class_name}</td>
                <td>{classItem.course_code}</td>
                <td>{classItem.course_name}</td>
                <td>{classItem.faculty_name}</td>
                <td>{classItem.lecturer_name}</td>
                <td>{classItem.total_registered_students}</td>
                <td>{classItem.venue}</td>
                <td>{classItem.scheduled_time}</td>
              </tr>
            ))}
          </tbody>
        </table>
        
        {classes.length === 0 && (
          <div style={{ textAlign: 'center', padding: '2rem', color: '#6b7280' }}>
            No classes found.
          </div>
        )}
      </div>
    </div>
  );
};

export default ClassList;