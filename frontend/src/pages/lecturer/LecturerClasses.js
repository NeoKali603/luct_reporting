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
  const [searchTerm, setSearchTerm] = useState('');
  const [filter, setFilter] = useState('all');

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
            setClasses(prevClasses => [...prevClasses, { ...response.data.data, id: response.data.data.id || Date.now() }]);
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
    setShowClassForm(false);
    setEditingClass(null);
  };

  const handleRefresh = () => {
    fetchClasses();
    toast.info('Refreshing classes...');
  };

  // Filter and search classes
  const filteredClasses = classes.filter(classItem => {
    const matchesSearch = classItem.course_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         classItem.class_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         classItem.code?.toLowerCase().includes(searchTerm.toLowerCase());
    
    if (filter === 'active') {
      return matchesSearch && classItem.is_active !== false;
    } else if (filter === 'archived') {
      return matchesSearch && classItem.is_active === false;
    }
    
    return matchesSearch;
  });

  // Statistics
  const totalClasses = classes.length;
  const activeClasses = classes.filter(c => c.is_active !== false).length;
  const totalStudents = classes.reduce((sum, classItem) => sum + (classItem.total_registered_students || classItem.students || 0), 0);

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
        <div className="header-content">
          <h1>My Classes</h1>
          <p>Manage your classes and course information</p>
        </div>
        <div className="header-actions">
          <button 
            className="btn btn-secondary"
            onClick={handleRefresh}
            title="Refresh classes"
            disabled={loading}
          >
            🔄 Refresh
          </button>
          <button
            className="btn btn-primary"
            onClick={() => setShowClassForm(true)}
          >
            + Add New Class
          </button>
        </div>
      </div>

      {/* Statistics */}
      <div className="classes-stats">
        <div className="stat-card">
          <div className="stat-icon">📚</div>
          <div className="stat-content">
            <span className="stat-number">{totalClasses}</span>
            <span className="stat-label">Total Classes</span>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">✅</div>
          <div className="stat-content">
            <span className="stat-number">{activeClasses}</span>
            <span className="stat-label">Active Classes</span>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">👥</div>
          <div className="stat-content">
            <span className="stat-number">{totalStudents}</span>
            <span className="stat-label">Total Students</span>
          </div>
        </div>
      </div>

      {/* Controls */}
      <div className="classes-controls">
        <div className="search-box">
          <input
            type="text"
            className="search-input"
            placeholder="Search classes..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          <span className="search-icon">🔍</span>
        </div>
        <div className="filter-buttons">
          <button
            className={`filter-btn ${filter === 'all' ? 'active' : ''}`}
            onClick={() => setFilter('all')}
          >
            All
          </button>
          <button
            className={`filter-btn ${filter === 'active' ? 'active' : ''}`}
            onClick={() => setFilter('active')}
          >
            Active
          </button>
          <button
            className={`filter-btn ${filter === 'archived' ? 'active' : ''}`}
            onClick={() => setFilter('archived')}
          >
            Archived
          </button>
        </div>
      </div>

      {loading ? (
        <div className="loading">Loading classes...</div>
      ) : (
        <div className="classes-grid">
          {filteredClasses.map(classItem => (
            <div key={classItem.id} className="class-card">
              <div className="class-header">
                <h3>{classItem.course_name || classItem.name}</h3>
                <div className="class-actions">
                  <button
                    className="btn-edit"
                    onClick={() => handleEditClass(classItem)}
                    title="Edit class"
                    disabled={deletingClassId === classItem.id}
                  >
                    ✏️ Edit
                  </button>
                  <button
                    className="btn-delete"
                    onClick={() => handleDeleteClass(classItem.id)}
                    title="Delete class"
                    disabled={deletingClassId === classItem.id}
                  >
                    {deletingClassId === classItem.id ? '⏳' : '🗑️'}
                  </button>
                </div>
              </div>
              
              <div className="class-code">
                {classItem.class_name || classItem.code}
              </div>
              
              <div className="class-details">
                <div className="detail-item">
                  <span className="detail-label">Schedule:</span>
                  <span className="detail-value">{classItem.schedule || 'Not specified'}</span>
                </div>
                <div className="detail-item">
                  <span className="detail-label">Students:</span>
                  <span className="detail-value">{classItem.total_registered_students || classItem.students || 0}</span>
                </div>
                <div className="detail-item">
                  <span className="detail-label">Room:</span>
                  <span className="detail-value">{classItem.room || 'Not specified'}</span>
                </div>
                <div className="detail-item">
                  <span className="detail-label">Credits:</span>
                  <span className="detail-value">{classItem.credits || 'Not specified'}</span>
                </div>
              </div>
              
              {classItem.course_description && (
                <div className="class-description">
                  <p>{classItem.course_description}</p>
                </div>
              )}
              
              <div className="class-footer">
                <div className="class-meta">
                  <span>Created: {new Date(classItem.created_at).toLocaleDateString()}</span>
                  <span>Updated: {new Date(classItem.updated_at).toLocaleDateString()}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {!loading && filteredClasses.length === 0 && (
        <div className="empty-state">
          <div className="empty-icon">📚</div>
          <h3>No Classes Found</h3>
          <p>
            {searchTerm || filter !== 'all' 
              ? 'No classes match your search criteria.' 
              : 'You haven\'t created any classes yet. Start by adding your first class.'
            }
          </p>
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