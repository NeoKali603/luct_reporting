import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import api, { createClass, updateClass, deleteClass, triggerDashboardRefresh } from '../../utils/api';
import ClassForm from '../../components/ClassForm';
import './LecturerClasses.css';

const LecturerClasses = () => {
  const [classes, setClasses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showClassForm, setShowClassForm] = useState(false);
  const [editingClass, setEditingClass] = useState(null);
  const [deletingClassId, setDeletingClassId] = useState(null);

  const getUserData = () => {
    try {
      const user = localStorage.getItem('user');
      return user ? JSON.parse(user) : {};
    } catch (error) {
      console.error('Error parsing user data:', error);
      return {};
    }
  };

  const user = getUserData();

  useEffect(() => {
    if (user.id) {
      fetchClasses();
    }
  }, [user.id]);

  const fetchClasses = async () => {
    try {
      setLoading(true);
      console.log('Fetching classes for lecturer ID:', user.id);
      const response = await api.get(`/classes/lecturer/${user.id}`);
      console.log('Classes API response:', response);
      
      if (response.data.success) {
        setClasses(response.data.data || []);
      } else {
        toast.error(response.data.message || 'Failed to fetch classes');
      }
    } catch (error) {
      console.error('Error fetching classes:', error);
      toast.error('Failed to fetch classes. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleEditClass = (classItem) => {
    console.log('Editing class:', classItem);
    setEditingClass(classItem);
    setShowClassForm(true);
  };

  const handleDeleteClass = async (classId) => {
    console.log('Attempting to delete class ID:', classId);
    
    if (!window.confirm('Are you sure you want to delete this class? This action cannot be undone.')) {
      return;
    }

    try {
      setDeletingClassId(classId);
      const response = await deleteClass(classId);
      console.log('Delete response:', response);
      
      if (response.data.success) {
        toast.success('Class deleted successfully');
        // Remove the deleted class from local state
        setClasses(prevClasses => prevClasses.filter(classItem => classItem.id !== classId));
        // Trigger dashboard refresh after deletion
        triggerDashboardRefresh();
      } else {
        toast.error(response.data.message || 'Failed to delete class');
      }
    } catch (error) {
      console.error('Error deleting class:', error);
      if (error.response?.status === 404) {
        toast.error('Class not found. It may have already been deleted.');
        // Remove from local state if not found (already deleted)
        setClasses(prevClasses => prevClasses.filter(classItem => classItem.id !== classId));
      } else if (error.response?.status === 403) {
        toast.error('You do not have permission to delete this class.');
      } else {
        toast.error('Failed to delete class. Please try again.');
      }
    } finally {
      setDeletingClassId(null);
    }
  };

  const handleClassSubmit = async (classData) => {
    try {
      console.log('Submitting class data:', classData);
      console.log('Editing class:', editingClass);
      
      let response;
      if (editingClass) {
        // Update existing class
        response = await updateClass(editingClass.id, classData);
        console.log('Update response:', response);
        
        if (response.data.success) {
          toast.success('Class updated successfully!');
          // Update the class in local state
          setClasses(prevClasses => 
            prevClasses.map(classItem => 
              classItem.id === editingClass.id 
                ? { ...response.data.data, id: editingClass.id }
                : classItem
            )
          );
          triggerDashboardRefresh();
          setShowClassForm(false);
          setEditingClass(null);
        } else {
          toast.error(response.data.message || 'Failed to update class');
        }
      } else {
        // Create new class
        response = await createClass(classData);
        console.log('Create response:', response);
        
        if (response.data.success) {
          toast.success('Class created successfully!');
          // Add new class to local state
          if (response.data.data) {
            setClasses(prevClasses => [...prevClasses, response.data.data]);
          }
          triggerDashboardRefresh();
          setShowClassForm(false);
        } else {
          toast.error(response.data.message || 'Failed to create class');
        }
      }
    } catch (error) {
      console.error('Error saving class:', error);
      if (error.response?.status === 400) {
        toast.error('Invalid class data. Please check all fields.');
      } else if (error.response?.status === 403) {
        toast.error('You do not have permission to perform this action.');
      } else {
        toast.error('Failed to save class. Please try again.');
      }
    }
  };

  const handleCancel = () => {
    console.log('Form cancelled');
    setShowClassForm(false);
    setEditingClass(null);
  };

  // Add a refresh function for manual refresh
  const handleRefresh = () => {
    fetchClasses();
    toast.info('Refreshing classes...');
  };

  if (showClassForm) {
    return (
      <div className="lecturer-classes">
        <ClassForm
          classData={editingClass}
          onClassSubmit={handleClassSubmit}
          onCancel={handleCancel}
        />
      </div>
    );
  }

  return (
    <div className="lecturer-classes">
      <div className="classes-header">
        <div className="header-top">
          <h1>My Classes</h1>
          <button 
            className="btn btn-secondary"
            onClick={handleRefresh}
            title="Refresh classes"
            disabled={loading}
          >
            🔄 Refresh
          </button>
        </div>
        <p>Manage your classes and course information</p>
        <button
          className="btn btn-primary"
          onClick={() => setShowClassForm(true)}
        >
          + Add New Class
        </button>
      </div>

      {loading ? (
        <div className="loading">Loading classes...</div>
      ) : (
        <div className="classes-grid">
          {classes.map(classItem => (
            <div key={classItem.id} className="class-card">
              <div className="class-header">
                <h3>{classItem.course_name || classItem.name}</h3>
                <div className="class-actions">
                  <button
                    className="btn-edit"
                    onClick={() => handleEditClass(classItem)}
                    title="Edit class"
                    aria-label={`Edit ${classItem.course_name || classItem.name}`}
                    disabled={deletingClassId === classItem.id}
                  >
                    ✏️ Edit
                  </button>
                  <button
                    className="btn-delete"
                    onClick={() => handleDeleteClass(classItem.id)}
                    title="Delete class"
                    aria-label={`Delete ${classItem.course_name || classItem.name}`}
                    disabled={deletingClassId === classItem.id}
                  >
                    {deletingClassId === classItem.id ? '⏳ Deleting...' : '🗑️ Delete'}
                  </button>
                </div>
              </div>
              
              <div className="class-details">
                <p><strong>Class:</strong> {classItem.class_name || classItem.code}</p>
                <p><strong>Schedule:</strong> {classItem.schedule || 'Not specified'}</p>
                <p><strong>Students:</strong> {classItem.total_registered_students || classItem.students || 0}</p>
                <p><strong>Room:</strong> {classItem.room || 'Not specified'}</p>
                <p><strong>Credits:</strong> {classItem.credits || 'Not specified'}</p>
                {classItem.course_description && (
                  <p><strong>Description:</strong> {classItem.course_description}</p>
                )}
              </div>
              
              <div className="class-footer">
                <small>
                  Last updated: {new Date(classItem.updated_at).toLocaleDateString()}
                </small>
              </div>
            </div>
          ))}
        </div>
      )}

      {!loading && classes.length === 0 && (
        <div className="empty-state">
          <div className="empty-icon">📚</div>
          <h3>No Classes Found</h3>
          <p>You haven't created any classes yet. Start by adding your first class.</p>
          <button
            className="btn btn-primary"
            onClick={() => setShowClassForm(true)}
          >
            Add Your First Class
          </button>
        </div>
      )}
    </div>
  );
};

export default LecturerClasses;