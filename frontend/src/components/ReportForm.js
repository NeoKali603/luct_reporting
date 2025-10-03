import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import api, { createReportWithRefresh, updateReportWithRefresh } from '../utils/api';
import './ReportForm.css';

const ReportForm = ({ reportData, onReportSubmit, onCancel }) => {
  const [formData, setFormData] = useState({
    date_of_lecture: '',
    course_name: '',
    class_name: '',
    actual_students_present: '',
    total_registered_students: '',
    topic_taught: '',
    learning_objectives: '',
    teaching_methods: '',
    materials_used: '',
    challenges_faced: '',
    solutions_applied: '',
    next_lecture_preview: ''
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
    if (reportData) {
      // Pre-fill form when editing
      setFormData({
        date_of_lecture: reportData.date_of_lecture || '',
        course_name: reportData.course_name || '',
        class_name: reportData.class_name || '',
        actual_students_present: reportData.actual_students_present || '',
        total_registered_students: reportData.total_registered_students || '',
        topic_taught: reportData.topic_taught || '',
        learning_objectives: reportData.learning_objectives || '',
        teaching_methods: reportData.teaching_methods || '',
        materials_used: reportData.materials_used || '',
        challenges_faced: reportData.challenges_faced || '',
        solutions_applied: reportData.solutions_applied || '',
        next_lecture_preview: reportData.next_lecture_preview || ''
      });
    }
  }, [reportData]);

  const validateForm = () => {
    const newErrors = {};

    if (!formData.date_of_lecture) newErrors.date_of_lecture = 'Date is required';
    if (!formData.course_name) newErrors.course_name = 'Course name is required';
    if (!formData.class_name) newErrors.class_name = 'Class name is required';
    if (!formData.actual_students_present) newErrors.actual_students_present = 'Students present is required';
    if (!formData.total_registered_students) newErrors.total_registered_students = 'Total students is required';
    if (!formData.topic_taught) newErrors.topic_taught = 'Topic taught is required';

    if (formData.actual_students_present && formData.total_registered_students) {
      const present = parseInt(formData.actual_students_present);
      const total = parseInt(formData.total_registered_students);
      
      if (present > total) {
        newErrors.actual_students_present = 'Students present cannot exceed total registered students';
      }
      if (present < 0) {
        newErrors.actual_students_present = 'Students present cannot be negative';
      }
      if (total <= 0) {
        newErrors.total_registered_students = 'Total students must be greater than 0';
      }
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
        actual_students_present: parseInt(formData.actual_students_present),
        total_registered_students: parseInt(formData.total_registered_students)
      };

      if (reportData) {
        // Update existing report
        await updateReportWithRefresh(reportData.id, submitData);
        toast.success('Report updated successfully! Dashboard will update...');
      } else {
        // Create new report
        await createReportWithRefresh(submitData);
        toast.success('Report created successfully! Dashboard will update...');
      }

      onReportSubmit();

    } catch (error) {
      console.error('Error saving report:', error);
      
      if (error.response?.status === 400) {
        toast.error('Invalid data. Please check your inputs.');
      } else if (error.response?.status === 403) {
        toast.error('You do not have permission to perform this action.');
      } else {
        toast.error('Failed to save report. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  const calculateAttendanceRate = () => {
    if (formData.actual_students_present && formData.total_registered_students) {
      const present = parseInt(formData.actual_students_present);
      const total = parseInt(formData.total_registered_students);
      if (total > 0) {
        return ((present / total) * 100).toFixed(1);
      }
    }
    return 0;
  };

  return (
    <div className="report-form-container">
      <div className="report-form-header">
        <h1>{reportData ? 'Edit Report' : 'Create New Report'}</h1>
        <p>Fill in the details of your lecture report</p>
      </div>

      <form onSubmit={handleSubmit} className="report-form">
        <div className="form-section">
          <h3>Basic Information</h3>
          <div className="form-row">
            <div className="form-group">
              <label htmlFor="date_of_lecture">Date of Lecture *</label>
              <input
                type="date"
                id="date_of_lecture"
                name="date_of_lecture"
                value={formData.date_of_lecture}
                onChange={handleInputChange}
                className={errors.date_of_lecture ? 'error' : ''}
              />
              {errors.date_of_lecture && <span className="error-text">{errors.date_of_lecture}</span>}
            </div>

            <div className="form-group">
              <label htmlFor="course_name">Course Name *</label>
              <input
                type="text"
                id="course_name"
                name="course_name"
                value={formData.course_name}
                onChange={handleInputChange}
                placeholder="e.g., Computer Science 101"
                className={errors.course_name ? 'error' : ''}
              />
              {errors.course_name && <span className="error-text">{errors.course_name}</span>}
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="class_name">Class Name *</label>
              <input
                type="text"
                id="class_name"
                name="class_name"
                value={formData.class_name}
                onChange={handleInputChange}
                placeholder="e.g., CS101-A"
                className={errors.class_name ? 'error' : ''}
              />
              {errors.class_name && <span className="error-text">{errors.class_name}</span>}
            </div>

            <div className="form-group">
              <label htmlFor="topic_taught">Topic Taught *</label>
              <input
                type="text"
                id="topic_taught"
                name="topic_taught"
                value={formData.topic_taught}
                onChange={handleInputChange}
                placeholder="e.g., Introduction to Algorithms"
                className={errors.topic_taught ? 'error' : ''}
              />
              {errors.topic_taught && <span className="error-text">{errors.topic_taught}</span>}
            </div>
          </div>
        </div>

        <div className="form-section">
          <h3>Attendance Information</h3>
          <div className="form-row">
            <div className="form-group">
              <label htmlFor="actual_students_present">Students Present *</label>
              <input
                type="number"
                id="actual_students_present"
                name="actual_students_present"
                value={formData.actual_students_present}
                onChange={handleInputChange}
                min="0"
                className={errors.actual_students_present ? 'error' : ''}
              />
              {errors.actual_students_present && <span className="error-text">{errors.actual_students_present}</span>}
            </div>

            <div className="form-group">
              <label htmlFor="total_registered_students">Total Registered Students *</label>
              <input
                type="number"
                id="total_registered_students"
                name="total_registered_students"
                value={formData.total_registered_students}
                onChange={handleInputChange}
                min="1"
                className={errors.total_registered_students ? 'error' : ''}
              />
              {errors.total_registered_students && <span className="error-text">{errors.total_registered_students}</span>}
            </div>

            <div className="form-group">
              <label>Attendance Rate</label>
              <div className="attendance-display">
                <span className={`attendance-rate ${calculateAttendanceRate() >= 80 ? 'high' : calculateAttendanceRate() >= 60 ? 'medium' : 'low'}`}>
                  {calculateAttendanceRate()}%
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="form-section">
          <h3>Lecture Details</h3>
          
          <div className="form-group">
            <label htmlFor="learning_objectives">Learning Objectives</label>
            <textarea
              id="learning_objectives"
              name="learning_objectives"
              value={formData.learning_objectives}
              onChange={handleInputChange}
              placeholder="What were the main learning objectives for this lecture?"
              rows="3"
            />
          </div>

          <div className="form-group">
            <label htmlFor="teaching_methods">Teaching Methods</label>
            <textarea
              id="teaching_methods"
              name="teaching_methods"
              value={formData.teaching_methods}
              onChange={handleInputChange}
              placeholder="What teaching methods did you use? (e.g., Lecture, Discussion, Group Work)"
              rows="3"
            />
          </div>

          <div className="form-group">
            <label htmlFor="materials_used">Materials Used</label>
            <textarea
              id="materials_used"
              name="materials_used"
              value={formData.materials_used}
              onChange={handleInputChange}
              placeholder="What materials or resources did you use? (e.g., Slides, Whiteboard, Online tools)"
              rows="2"
            />
          </div>
        </div>

        <div className="form-section">
          <h3>Reflection & Planning</h3>
          
          <div className="form-group">
            <label htmlFor="challenges_faced">Challenges Faced</label>
            <textarea
              id="challenges_faced"
              name="challenges_faced"
              value={formData.challenges_faced}
              onChange={handleInputChange}
              placeholder="What challenges did you encounter during the lecture?"
              rows="3"
            />
          </div>

          <div className="form-group">
            <label htmlFor="solutions_applied">Solutions Applied</label>
            <textarea
              id="solutions_applied"
              name="solutions_applied"
              value={formData.solutions_applied}
              onChange={handleInputChange}
              placeholder="How did you address these challenges?"
              rows="3"
            />
          </div>

          <div className="form-group">
            <label htmlFor="next_lecture_preview">Next Lecture Preview</label>
            <textarea
              id="next_lecture_preview"
              name="next_lecture_preview"
              value={formData.next_lecture_preview}
              onChange={handleInputChange}
              placeholder="What will you cover in the next lecture? Any preparations needed?"
              rows="3"
            />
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
            {loading ? 'Saving...' : (reportData ? 'Update Report' : 'Create Report')}
          </button>
        </div>
      </form>
    </div>
  );
};

export default ReportForm;