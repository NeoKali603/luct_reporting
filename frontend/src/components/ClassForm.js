import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import api, { createClass, updateClass, triggerDashboardRefresh } from '../utils/api';
import './ClassForm.css';

const ClassForm = ({ classData, onClassSubmit, onCancel }) => {
  const [formData, setFormData] = useState({
    name: '',
    code: '',
    schedule: '',
    students: '',
    room: '',
    credits: '',
    course_description: '',
    semester: '',
    academic_year: ''
  });
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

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
    if (classData) {
      // Pre-fill form when editing
      setFormData({
        name: classData.name || '',
        code: classData.code || '',
        schedule: classData.schedule || '',
        students: classData.students || '',
        room: classData.room || '',
        credits: classData.credits || '',
        course_description: classData.course_description || '',
        semester: classData.semester || '',
        academic_year: classData.academic_year || ''
      });
    }
  }, [classData]);

  const validateForm = () => {
    const newErrors = {};

    if (!formData.name) newErrors.name = 'Class name is required';
    if (!formData.code) newErrors.code = 'Class code is required';
    if (!formData.schedule) newErrors.schedule = 'Schedule is required';
    if (!formData.students) newErrors.students = 'Number of students is required';
    if (!formData.credits) newErrors.credits = 'Credits is required';

    if (formData.students) {
      const students = parseInt(formData.students);
      if (students < 0) newErrors.students = 'Number of students cannot be negative';
      if (students > 500) newErrors.students = 'Number of students seems too high';
    }

    if (formData.credits) {
      const credits = parseInt(formData.credits);
      if (credits < 0) newErrors.credits = 'Credits cannot be negative';
      if (credits > 10) newErrors.credits = 'Credits seem too high';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));

    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      toast.error('Please fix the form errors before submitting');
      return;
    }

    setLoading(true);

    try {
      const submitData = {
        ...formData,
        lecturer_id: user.id,
        students: parseInt(formData.students),
        credits: parseInt(formData.credits)
      };

      let response;
      if (classData) {
        // Update existing class
        response = await updateClass(classData.id, submitData);
        toast.success('Class updated successfully! Dashboard will update...');
      } else {
        // Create new class
        response = await createClass(submitData);
        toast.success('Class created successfully! Dashboard will update...');
      }

      // Trigger dashboard refresh after successful operation
      if (response.data.success) {
        triggerDashboardRefresh();
        onClassSubmit();
      } else {
        toast.error(response.data.message || 'Failed to save class');
      }

    } catch (error) {
      console.error('Error saving class:', error);
      
      if (error.response?.status === 400) {
        toast.error('Invalid data. Please check your inputs.');
      } else if (error.response?.status === 403) {
        toast.error('You do not have permission to perform this action.');
      } else if (error.response?.status === 409) {
        toast.error('A class with this code already exists.');
      } else {
        toast.error('Failed to save class. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  const getCurrentAcademicYear = () => {
    const currentYear = new Date().getFullYear();
    return `${currentYear}-${currentYear + 1}`;
  };

  return (
    <div className="class-form-container">
      <div className="class-form-header">
        <h1>{classData ? 'Edit Class' : 'Create New Class'}</h1>
        <p>Fill in the details of your class</p>
      </div>

      <form onSubmit={handleSubmit} className="class-form">
        <div className="form-section">
          <h3>Basic Information</h3>
          <div className="form-row">
            <div className="form-group">
              <label htmlFor="name">Class Name *</label>
              <input
                type="text"
                id="name"
                name="name"
                value={formData.name}
                onChange={handleInputChange}
                placeholder="e.g., Computer Science Fundamentals"
                className={errors.name ? 'error' : ''}
              />
              {errors.name && <span className="error-text">{errors.name}</span>}
            </div>

            <div className="form-group">
              <label htmlFor="code">Class Code *</label>
              <input
                type="text"
                id="code"
                name="code"
                value={formData.code}
                onChange={handleInputChange}
                placeholder="e.g., CS101"
                className={errors.code ? 'error' : ''}
              />
              {errors.code && <span className="error-text">{errors.code}</span>}
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="schedule">Schedule *</label>
              <input
                type="text"
                id="schedule"
                name="schedule"
                value={formData.schedule}
                onChange={handleInputChange}
                placeholder="e.g., Mon 10:00 AM - 12:00 PM"
                className={errors.schedule ? 'error' : ''}
              />
              {errors.schedule && <span className="error-text">{errors.schedule}</span>}
            </div>

            <div className="form-group">
              <label htmlFor="room">Room/Location</label>
              <input
                type="text"
                id="room"
                name="room"
                value={formData.room}
                onChange={handleInputChange}
                placeholder="e.g., Room 101, Lab A"
              />
            </div>
          </div>
        </div>

        <div className="form-section">
          <h3>Academic Details</h3>
          <div className="form-row">
            <div className="form-group">
              <label htmlFor="students">Number of Students *</label>
              <input
                type="number"
                id="students"
                name="students"
                value={formData.students}
                onChange={handleInputChange}
                min="0"
                max="500"
                className={errors.students ? 'error' : ''}
              />
              {errors.students && <span className="error-text">{errors.students}</span>}
            </div>

            <div className="form-group">
              <label htmlFor="credits">Credits *</label>
              <input
                type="number"
                id="credits"
                name="credits"
                value={formData.credits}
                onChange={handleInputChange}
                min="0"
                max="10"
                step="0.5"
                className={errors.credits ? 'error' : ''}
              />
              {errors.credits && <span className="error-text">{errors.credits}</span>}
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="semester">Semester</label>
              <select
                id="semester"
                name="semester"
                value={formData.semester}
                onChange={handleInputChange}
              >
                <option value="">Select Semester</option>
                <option value="Fall">Fall</option>
                <option value="Spring">Spring</option>
                <option value="Summer">Summer</option>
                <option value="Winter">Winter</option>
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="academic_year">Academic Year</label>
              <input
                type="text"
                id="academic_year"
                name="academic_year"
                value={formData.academic_year || getCurrentAcademicYear()}
                onChange={handleInputChange}
                placeholder="e.g., 2024-2025"
              />
            </div>
          </div>
        </div>

        <div className="form-section">
          <h3>Course Description</h3>
          <div className="form-group">
            <label htmlFor="course_description">Course Description</label>
            <textarea
              id="course_description"
              name="course_description"
              value={formData.course_description}
              onChange={handleInputChange}
              placeholder="Provide a brief description of the course, learning objectives, and any important information for students..."
              rows="5"
            />
            <div className="char-count">
              {formData.course_description.length}/500 characters
            </div>
          </div>
        </div>

        <div className="form-actions">
          <button
            type="button"
            onClick={onCancel}
            className="btn btn-secondary"
            disabled={loading}
          >
            Cancel
          </button>
          <button
            type="submit"
            className="btn btn-primary"
            disabled={loading}
          >
            {loading ? 'Saving...' : (classData ? 'Update Class' : 'Create Class')}
          </button>
        </div>
      </form>
    </div>
  );
};

export default ClassForm;