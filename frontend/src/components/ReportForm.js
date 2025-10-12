import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import api from '../utils/api';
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
  const [touched, setTouched] = useState({});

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
        actual_students_present: reportData.actual_students_present?.toString() || '',
        total_registered_students: reportData.total_registered_students?.toString() || '',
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

  const triggerDashboardRefresh = () => {
    window.dispatchEvent(new CustomEvent('dashboardRefresh'));
  };

  const createReportWithRefresh = async (reportData) => {
    try {
      const response = await api.post('/reports', reportData);
      triggerDashboardRefresh();
      return response;
    } catch (error) {
      throw error;
    }
  };

  const updateReportWithRefresh = async (reportId, reportData) => {
    try {
      const response = await api.put(`/reports/${reportId}`, reportData);
      triggerDashboardRefresh();
      return response;
    } catch (error) {
      throw error;
    }
  };

  const validateField = (name, value) => {
    const newErrors = { ...errors };

    switch (name) {
      case 'date_of_lecture':
        if (!value.trim()) {
          newErrors.date_of_lecture = 'Date is required';
        } else {
          delete newErrors.date_of_lecture;
        }
        break;

      case 'course_name':
        if (!value.trim()) {
          newErrors.course_name = 'Course name is required';
        } else {
          delete newErrors.course_name;
        }
        break;

      case 'class_name':
        if (!value.trim()) {
          newErrors.class_name = 'Class name is required';
        } else {
          delete newErrors.class_name;
        }
        break;

      case 'topic_taught':
        if (!value.trim()) {
          newErrors.topic_taught = 'Topic taught is required';
        } else {
          delete newErrors.topic_taught;
        }
        break;

      case 'actual_students_present':
        if (!value.trim()) {
          newErrors.actual_students_present = 'Students present is required';
        } else {
          const present = parseInt(value);
          if (isNaN(present) || present < 0) {
            newErrors.actual_students_present = 'Must be a valid number (0 or more)';
          } else {
            delete newErrors.actual_students_present;
          }
        }
        break;

      case 'total_registered_students':
        if (!value.trim()) {
          newErrors.total_registered_students = 'Total students is required';
        } else {
          const total = parseInt(value);
          if (isNaN(total) || total <= 0) {
            newErrors.total_registered_students = 'Must be greater than 0';
          } else {
            delete newErrors.total_registered_students;
          }
        }
        break;

      default:
        break;
    }

    // Cross-field validation
    if (formData.actual_students_present && formData.total_registered_students && !newErrors.actual_students_present && !newErrors.total_registered_students) {
      const present = parseInt(formData.actual_students_present);
      const total = parseInt(formData.total_registered_students);
      if (present > total) {
        newErrors.actual_students_present = 'Students present cannot exceed total registered students';
      }
    }

    setErrors(newErrors);
  };

  const validateForm = () => {
    const newErrors = {};

    // Validate all required fields
    if (!formData.date_of_lecture.trim()) {
      newErrors.date_of_lecture = 'Date is required';
    }

    if (!formData.course_name.trim()) {
      newErrors.course_name = 'Course name is required';
    }

    if (!formData.class_name.trim()) {
      newErrors.class_name = 'Class name is required';
    }

    if (!formData.topic_taught.trim()) {
      newErrors.topic_taught = 'Topic taught is required';
    }

    // Students present validation
    if (!formData.actual_students_present.trim()) {
      newErrors.actual_students_present = 'Students present is required';
    } else {
      const present = parseInt(formData.actual_students_present);
      if (isNaN(present) || present < 0) {
        newErrors.actual_students_present = 'Must be a valid number (0 or more)';
      }
    }

    // Total students validation
    if (!formData.total_registered_students.trim()) {
      newErrors.total_registered_students = 'Total students is required';
    } else {
      const total = parseInt(formData.total_registered_students);
      if (isNaN(total) || total <= 0) {
        newErrors.total_registered_students = 'Must be greater than 0';
      }
    }

    // Cross-field validation
    if (!newErrors.actual_students_present && !newErrors.total_registered_students) {
      const present = parseInt(formData.actual_students_present);
      const total = parseInt(formData.total_registered_students);
      if (present > total) {
        newErrors.actual_students_present = 'Students present cannot exceed total registered students';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    
    // For number fields, allow only numbers and empty string
    if (name === 'actual_students_present' || name === 'total_registered_students') {
      if (value === '' || /^\d*$/.test(value)) {
        setFormData(prev => ({
          ...prev,
          [name]: value
        }));
        
        // Validate this field immediately
        validateField(name, value);
      }
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: value
      }));
      
      // Validate this field immediately
      validateField(name, value);
    }

    // Mark field as touched
    setTouched(prev => ({
      ...prev,
      [name]: true
    }));
  };

  const handleBlur = (e) => {
    const { name, value } = e.target;
    setTouched(prev => ({
      ...prev,
      [name]: true
    }));
    validateField(name, value);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    console.log('Form data before validation:', formData);
    
    // Mark all fields as touched to show all errors
    const allFields = ['date_of_lecture', 'course_name', 'class_name', 'topic_taught', 'actual_students_present', 'total_registered_students'];
    const allTouched = {};
    allFields.forEach(field => {
      allTouched[field] = true;
    });
    setTouched(allTouched);
    
    const isValid = validateForm();
    console.log('Form validation result:', isValid);
    console.log('Current errors:', errors);
    
    if (!isValid) {
      toast.error('Please fix the form errors before submitting');
      
      // Scroll to first error
      const firstErrorField = Object.keys(errors)[0];
      if (firstErrorField) {
        const errorElement = document.getElementById(firstErrorField);
        if (errorElement) {
          errorElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
          errorElement.focus();
        }
      }
      
      return;
    }

    setLoading(true);

    try {
      const submitData = {
        ...formData,
        lecturer_id: user?.id || 'demo-user',
        actual_students_present: parseInt(formData.actual_students_present),
        total_registered_students: parseInt(formData.total_registered_students),
        attendance_rate: parseFloat(calculateAttendanceRate())
      };

      console.log('Submitting data:', submitData);

      let response;
      
      if (reportData && reportData.id) {
        response = await updateReportWithRefresh(reportData.id, submitData);
        toast.success('Report updated successfully!');
      } else {
        response = await createReportWithRefresh(submitData);
        toast.success('Report created successfully!');
      }

      // Call the parent callback with the submitted data
      if (onReportSubmit) {
        onReportSubmit(response?.data?.data || submitData);
      }

    } catch (error) {
      console.error('Error saving report:', error);
      
      if (error.response?.status === 400) {
        toast.error('Invalid data. Please check your inputs.');
      } else if (error.response?.status === 403) {
        toast.error('You do not have permission to perform this action.');
      } else if (error.code === 'NETWORK_ERROR' || !navigator.onLine) {
        // If API fails, use local data and call callback
        console.log('API unavailable, using local data');
        const localData = {
          ...formData,
          id: reportData?.id || Date.now(),
          lecturer_id: user?.id || 'demo-user',
          actual_students_present: parseInt(formData.actual_students_present),
          total_registered_students: parseInt(formData.total_registered_students),
          attendance_rate: parseFloat(calculateAttendanceRate()),
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        };
        
        if (onReportSubmit) {
          onReportSubmit(localData);
        }
        toast.success('Report saved locally (API unavailable)');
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
    return '0';
  };

  // Check if form has any errors
  const hasErrors = Object.keys(errors).length > 0;

  // Helper to show error only if field is touched
  const shouldShowError = (fieldName) => {
    return touched[fieldName] && errors[fieldName];
  };

  return (
    <div className="report-form-container">
      <div className="report-form-header">
        <h1>{reportData ? 'Edit Report' : 'Create New Report'}</h1>
        <p>Fill in the details of your lecture report</p>
        
        {/* Show form status */}
        {hasErrors && (
          <div className="form-errors-summary">
            <span className="error-text">⚠️ Please fix the errors highlighted below before submitting.</span>
          </div>
        )}
      </div>

      <form onSubmit={handleSubmit} className="report-form" noValidate>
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
                onBlur={handleBlur}
                className={shouldShowError('date_of_lecture') ? 'error' : ''}
                max={new Date().toISOString().split('T')[0]}
              />
              {shouldShowError('date_of_lecture') && (
                <span className="error-text">{errors.date_of_lecture}</span>
              )}
            </div>

            <div className="form-group">
              <label htmlFor="course_name">Course Name *</label>
              <input
                type="text"
                id="course_name"
                name="course_name"
                value={formData.course_name}
                onChange={handleInputChange}
                onBlur={handleBlur}
                placeholder="e.g., Computer Science 101"
                className={shouldShowError('course_name') ? 'error' : ''}
              />
              {shouldShowError('course_name') && (
                <span className="error-text">{errors.course_name}</span>
              )}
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
                onBlur={handleBlur}
                placeholder="e.g., CS101-A"
                className={shouldShowError('class_name') ? 'error' : ''}
              />
              {shouldShowError('class_name') && (
                <span className="error-text">{errors.class_name}</span>
              )}
            </div>

            <div className="form-group">
              <label htmlFor="topic_taught">Topic Taught *</label>
              <input
                type="text"
                id="topic_taught"
                name="topic_taught"
                value={formData.topic_taught}
                onChange={handleInputChange}
                onBlur={handleBlur}
                placeholder="e.g., Introduction to Algorithms"
                className={shouldShowError('topic_taught') ? 'error' : ''}
              />
              {shouldShowError('topic_taught') && (
                <span className="error-text">{errors.topic_taught}</span>
              )}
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
                onBlur={handleBlur}
                min="0"
                className={shouldShowError('actual_students_present') ? 'error' : ''}
              />
              {shouldShowError('actual_students_present') && (
                <span className="error-text">{errors.actual_students_present}</span>
              )}
            </div>

            <div className="form-group">
              <label htmlFor="total_registered_students">Total Registered Students *</label>
              <input
                type="number"
                id="total_registered_students"
                name="total_registered_students"
                value={formData.total_registered_students}
                onChange={handleInputChange}
                onBlur={handleBlur}
                min="1"
                className={shouldShowError('total_registered_students') ? 'error' : ''}
              />
              {shouldShowError('total_registered_students') && (
                <span className="error-text">{errors.total_registered_students}</span>
              )}
            </div>

            <div className="form-group">
              <label>Attendance Rate</label>
              <div className="attendance-display">
                <span className={`attendance-rate ${calculateAttendanceRate() >= 80 ? 'high' : calculateAttendanceRate() >= 60 ? 'medium' : 'low'}`}>
                  {calculateAttendanceRate()}%
                </span>
                <small>Calculated automatically</small>
              </div>
            </div>
          </div>
        </div>

        {/* Rest of your form sections */}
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