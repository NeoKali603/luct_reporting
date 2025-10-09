import React, { useState, useEffect } from 'react';
import api from '../../utils/api';
import './PRLCourses.css'; // Import the CSS file

const PRLCourses = () => {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [showReportModal, setShowReportModal] = useState(false);
  const [showAddCourseModal, setShowAddCourseModal] = useState(false);
  const [showEditCourseModal, setShowEditCourseModal] = useState(false);

  useEffect(() => {
    fetchCourses();
  }, []);

  const fetchCourses = async () => {
    try {
      // Mock data with additional details
      const mockCourses = [
        { 
          id: 1, 
          code: 'CS101', 
          name: 'Introduction to Programming', 
          lecturer: 'Dr. Smith',
          lecturerEmail: 'smith@university.edu',
          stream: 'Computer Science',
          students: 45,
          status: 'Active',
          description: 'Fundamental concepts of programming using Python. Covers variables, control structures, functions, and basic algorithms.',
          semester: 'Fall 2024',
          credits: 3,
          schedule: 'Mon/Wed 10:00-11:30 AM',
          classroom: 'Building A, Room 101',
          prerequisites: 'None',
          enrollmentDate: '2024-08-15',
          completionRate: '92%',
          averageGrade: 'A-'
        },
        { 
          id: 2, 
          code: 'CS102', 
          name: 'Database Systems', 
          lecturer: 'Dr. Johnson',
          lecturerEmail: 'johnson@university.edu',
          stream: 'Computer Science',
          students: 38,
          status: 'Active',
          description: 'Introduction to database concepts, SQL, normalization, and database design principles.',
          semester: 'Fall 2024',
          credits: 3,
          schedule: 'Tue/Thu 2:00-3:30 PM',
          classroom: 'Building B, Room 205',
          prerequisites: 'CS101',
          enrollmentDate: '2024-08-15',
          completionRate: '88%',
          averageGrade: 'B+'
        },
        { 
          id: 3, 
          code: 'CS103', 
          name: 'Web Development', 
          lecturer: 'Dr. Williams',
          lecturerEmail: 'williams@university.edu',
          stream: 'Computer Science',
          students: 42,
          status: 'Active',
          description: 'Modern web development technologies including HTML5, CSS3, JavaScript, and React.',
          semester: 'Spring 2024',
          credits: 4,
          schedule: 'Mon/Wed/Fri 1:00-2:00 PM',
          classroom: 'Building C, Room 310',
          prerequisites: 'CS101',
          enrollmentDate: '2024-01-10',
          completionRate: '95%',
          averageGrade: 'A'
        },
      ];
      setCourses(mockCourses);
    } catch (error) {
      console.error('Error fetching courses:', error);
      setCourses([]);
    } finally {
      setLoading(false);
    }
  };

  const handleViewDetails = (course) => {
    setSelectedCourse(course);
    setShowDetailsModal(true);
  };

  const handleGenerateReport = (course) => {
    setSelectedCourse(course);
    setShowReportModal(true);
  };

  const handleAddCourse = () => {
    setShowAddCourseModal(true);
  };

  const handleEditCourse = (course) => {
    setSelectedCourse(course);
    setShowEditCourseModal(true);
  };

  const handleCloseModals = () => {
    setShowDetailsModal(false);
    setShowReportModal(false);
    setShowAddCourseModal(false);
    setShowEditCourseModal(false);
    setSelectedCourse(null);
  };

  const handleReportSubmit = (reportType) => {
    if (!selectedCourse) return;
    
    // Correct Excel extension
    const fileName = `${selectedCourse.code}_${reportType.replace(/\s+/g, '_')}_${new Date().toISOString().split('T')[0]}.xls`;
    
    // Create and download Excel file
    downloadExcelReport(fileName, reportType);
    
    // Show success message
    alert(`${reportType} for ${selectedCourse.name} has been generated and downloaded!\n\nFile: ${fileName}`);
    
    handleCloseModals();
  };

  const downloadExcelReport = (fileName, reportType) => {
    // Simulate Excel file download with correct extension
    const excelData = `Course Code,Course Name,Report Type,Generated Date,Status\n${selectedCourse.code},${selectedCourse.name},${reportType},${new Date().toLocaleDateString()},Completed`;
    const blob = new Blob([excelData], { 
      type: 'application/vnd.ms-excel' 
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleAddCourseSubmit = (event) => {
    event.preventDefault();
    const formData = new FormData(event.target);
    
    const newCourse = {
      id: courses.length + 1,
      code: formData.get('courseCode'),
      name: formData.get('courseName'),
      lecturer: formData.get('lecturer'),
      lecturerEmail: formData.get('lecturerEmail'),
      stream: formData.get('stream'),
      students: parseInt(formData.get('students')),
      status: 'Active',
      description: formData.get('description'),
      semester: formData.get('semester'),
      credits: parseInt(formData.get('credits')),
      schedule: formData.get('schedule'),
      classroom: formData.get('classroom'),
      prerequisites: formData.get('prerequisites'),
      enrollmentDate: new Date().toISOString().split('T')[0],
      completionRate: '0%',
      averageGrade: 'N/A'
    };
    
    // Add new course to the list
    setCourses(prev => [...prev, newCourse]);
    
    alert(`Course "${newCourse.code} - ${newCourse.name}" has been added successfully!`);
    handleCloseModals();
  };

  const handleEditCourseSubmit = (event) => {
    event.preventDefault();
    const formData = new FormData(event.target);
    
    const updatedCourse = {
      ...selectedCourse,
      code: formData.get('courseCode'),
      name: formData.get('courseName'),
      lecturer: formData.get('lecturer'),
      lecturerEmail: formData.get('lecturerEmail'),
      stream: formData.get('stream'),
      students: parseInt(formData.get('students')),
      description: formData.get('description'),
      semester: formData.get('semester'),
      credits: parseInt(formData.get('credits')),
      schedule: formData.get('schedule'),
      classroom: formData.get('classroom'),
      prerequisites: formData.get('prerequisites')
    };
    
    // Update course in the list
    setCourses(prev => prev.map(course => 
      course.id === selectedCourse.id ? updatedCourse : course
    ));
    
    alert(`Course "${updatedCourse.code} - ${updatedCourse.name}" has been updated successfully!`);
    handleCloseModals();
  };

  const handleDeleteCourse = (course) => {
    if (window.confirm(`Are you sure you want to delete "${course.code} - ${course.name}"?`)) {
      setCourses(prev => prev.filter(c => c.id !== course.id));
      alert(`Course "${course.code} - ${course.name}" has been deleted successfully!`);
    }
  };

  if (loading) {
    return <div className="dashboard-container loading">Loading courses...</div>;
  }

  return (
    <div className="dashboard-container">
      <div className="dashboard-header">
        <div className="header-content">
          <div className="header-text">
            <h1 className="dashboard-title">PRL - Courses</h1>
            <p className="dashboard-subtitle">
              View all courses and lectures under your academic stream
            </p>
          </div>
          <button 
            className="btn btn-success add-course-top-btn"
            onClick={handleAddCourse}
          >
            + Add Course
          </button>
        </div>
      </div>

      <div className="table-container">
        <table className="data-table">
          <thead>
            <tr>
              <th>Course Code</th>
              <th>Course Name</th>
              <th>Lecturer</th>
              <th>Stream</th>
              <th>Students</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {courses.map(course => (
              <tr key={course.id}>
                <td>{course.code}</td>
                <td>{course.name}</td>
                <td>{course.lecturer}</td>
                <td>{course.stream}</td>
                <td>{course.students}</td>
                <td>
                  <span className={`status ${course.status === 'Active' ? 'present' : 'absent'}`}>
                    {course.status}
                  </span>
                </td>
                <td>
                  <div className="action-buttons">
                    <button 
                      className="btn btn-primary view-details-btn"
                      onClick={() => handleViewDetails(course)}
                    >
                      View Details
                    </button>
                    <button 
                      className="btn btn-secondary report-btn"
                      onClick={() => handleGenerateReport(course)}
                    >
                      Generate Report
                    </button>
                    <button 
                      className="btn btn-warning edit-btn"
                      onClick={() => handleEditCourse(course)}
                    >
                      Edit
                    </button>
                    <button 
                      className="btn btn-danger delete-btn"
                      onClick={() => handleDeleteCourse(course)}
                    >
                      Delete
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        
        {courses.length === 0 && (
          <div className="no-courses-message">
            No courses found in your stream.
          </div>
        )}
      </div>

      {/* Course Details Modal */}
      {showDetailsModal && selectedCourse && (
        <div className="modal-overlay" onClick={handleCloseModals}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Course Details - {selectedCourse.code}</h3>
              <button className="modal-close" onClick={handleCloseModals}>×</button>
            </div>
            <div className="modal-body">
              <div className="details-grid">
                <div className="detail-item">
                  <label>Course Name:</label>
                  <span>{selectedCourse.name}</span>
                </div>
                <div className="detail-item">
                  <label>Lecturer:</label>
                  <span>{selectedCourse.lecturer}</span>
                </div>
                <div className="detail-item">
                  <label>Lecturer Email:</label>
                  <span>{selectedCourse.lecturerEmail}</span>
                </div>
                <div className="detail-item">
                  <label>Stream:</label>
                  <span>{selectedCourse.stream}</span>
                </div>
                <div className="detail-item">
                  <label>Students Enrolled:</label>
                  <span>{selectedCourse.students}</span>
                </div>
                <div className="detail-item">
                  <label>Status:</label>
                  <span className={`status ${selectedCourse.status === 'Active' ? 'present' : 'absent'}`}>
                    {selectedCourse.status}
                  </span>
                </div>
                <div className="detail-item">
                  <label>Semester:</label>
                  <span>{selectedCourse.semester}</span>
                </div>
                <div className="detail-item">
                  <label>Credits:</label>
                  <span>{selectedCourse.credits}</span>
                </div>
                <div className="detail-item">
                  <label>Schedule:</label>
                  <span>{selectedCourse.schedule}</span>
                </div>
                <div className="detail-item">
                  <label>Classroom:</label>
                  <span>{selectedCourse.classroom}</span>
                </div>
                <div className="detail-item">
                  <label>Prerequisites:</label>
                  <span>{selectedCourse.prerequisites}</span>
                </div>
                <div className="detail-item">
                  <label>Enrollment Date:</label>
                  <span>{selectedCourse.enrollmentDate}</span>
                </div>
                <div className="detail-item">
                  <label>Completion Rate:</label>
                  <span>{selectedCourse.completionRate}</span>
                </div>
                <div className="detail-item">
                  <label>Average Grade:</label>
                  <span>{selectedCourse.averageGrade}</span>
                </div>
                <div className="detail-item full-width">
                  <label>Course Description:</label>
                  <p>{selectedCourse.description}</p>
                </div>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-primary" onClick={handleCloseModals}>
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Report Generation Modal */}
      {showReportModal && selectedCourse && (
        <div className="modal-overlay" onClick={handleCloseModals}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Generate Report - {selectedCourse.code}</h3>
              <button className="modal-close" onClick={handleCloseModals}>×</button>
            </div>
            <div className="modal-body">
              <p className="report-description">
                Select the type of report to generate for <strong>{selectedCourse.name}</strong>:
              </p>
              
              <div className="report-options">
                <div className="report-type">
                  <h4>Report Type</h4>
                  <div className="report-buttons">
                    <button 
                      className="btn btn-secondary report-type-btn"
                      onClick={() => handleReportSubmit('Attendance Report')}
                    >
                      Attendance Report
                    </button>
                    <button 
                      className="btn btn-secondary report-type-btn"
                      onClick={() => handleReportSubmit('Performance Report')}
                    >
                      Performance Report
                    </button>
                    <button 
                      className="btn btn-secondary report-type-btn"
                      onClick={() => handleReportSubmit('Course Summary')}
                    >
                      Course Summary
                    </button>
                    <button 
                      className="btn btn-secondary report-type-btn"
                      onClick={() => handleReportSubmit('Student Progress')}
                    >
                      Student Progress
                    </button>
                  </div>
                </div>
                
                <div className="report-format">
                  <h4>Export Format</h4>
                  <div className="format-options">
                    <div className="format-option selected">
                      <span>📊 Excel Spreadsheet (.xls)</span>
                    </div>
                  </div>
                  <p className="format-note">
                    Report will be automatically downloaded in Excel format.
                  </p>
                </div>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={handleCloseModals}>
                Cancel
              </button>
              <button 
                className="btn btn-primary" 
                onClick={() => handleReportSubmit('Quick Report')}
              >
                Download Excel Report
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add Course Modal */}
      {showAddCourseModal && (
        <div className="modal-overlay" onClick={handleCloseModals}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Add New Course</h3>
              <button className="modal-close" onClick={handleCloseModals}>×</button>
            </div>
            <div className="modal-body">
              <form className="add-course-form" onSubmit={handleAddCourseSubmit}>
                <div className="form-row">
                  <div className="form-group">
                    <label htmlFor="courseCode">Course Code *</label>
                    <input 
                      type="text" 
                      id="courseCode"
                      name="courseCode"
                      className="form-control"
                      placeholder="e.g., CS101"
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label htmlFor="courseName">Course Name *</label>
                    <input 
                      type="text" 
                      id="courseName"
                      name="courseName"
                      className="form-control"
                      placeholder="e.g., Introduction to Programming"
                      required
                    />
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label htmlFor="lecturer">Lecturer *</label>
                    <input 
                      type="text" 
                      id="lecturer"
                      name="lecturer"
                      className="form-control"
                      placeholder="e.g., Dr. Smith"
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label htmlFor="lecturerEmail">Lecturer Email *</label>
                    <input 
                      type="email" 
                      id="lecturerEmail"
                      name="lecturerEmail"
                      className="form-control"
                      placeholder="e.g., smith@university.edu"
                      required
                    />
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label htmlFor="stream">Stream *</label>
                    <select id="stream" name="stream" className="form-control" required>
                      <option value="">Select Stream</option>
                      <option value="Computer Science">Computer Science</option>
                      <option value="Information Technology">Information Technology</option>
                      <option value="Software Engineering">Software Engineering</option>
                      <option value="Data Science">Data Science</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label htmlFor="students">Number of Students *</label>
                    <input 
                      type="number" 
                      id="students"
                      name="students"
                      className="form-control"
                      placeholder="e.g., 45"
                      min="1"
                      required
                    />
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label htmlFor="semester">Semester *</label>
                    <select id="semester" name="semester" className="form-control" required>
                      <option value="">Select Semester</option>
                      <option value="Fall 2024">Fall 2024</option>
                      <option value="Spring 2024">Spring 2024</option>
                      <option value="Summer 2024">Summer 2024</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label htmlFor="credits">Credits *</label>
                    <input 
                      type="number" 
                      id="credits"
                      name="credits"
                      className="form-control"
                      placeholder="e.g., 3"
                      min="1"
                      max="6"
                      required
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label htmlFor="schedule">Schedule *</label>
                  <input 
                    type="text" 
                    id="schedule"
                    name="schedule"
                    className="form-control"
                    placeholder="e.g., Mon/Wed 10:00-11:30 AM"
                    required
                  />
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label htmlFor="classroom">Classroom *</label>
                    <input 
                      type="text" 
                      id="classroom"
                      name="classroom"
                      className="form-control"
                      placeholder="e.g., Building A, Room 101"
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label htmlFor="prerequisites">Prerequisites</label>
                    <input 
                      type="text" 
                      id="prerequisites"
                      name="prerequisites"
                      className="form-control"
                      placeholder="e.g., CS101 or None"
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label htmlFor="description">Course Description</label>
                  <textarea 
                    id="description"
                    name="description"
                    className="form-control"
                    rows="3"
                    placeholder="Enter course description..."
                  ></textarea>
                </div>

                <div className="modal-footer">
                  <button type="button" className="btn btn-secondary" onClick={handleCloseModals}>
                    Cancel
                  </button>
                  <button type="submit" className="btn btn-success">
                    Add Course
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Edit Course Modal */}
      {showEditCourseModal && selectedCourse && (
        <div className="modal-overlay" onClick={handleCloseModals}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Edit Course - {selectedCourse.code}</h3>
              <button className="modal-close" onClick={handleCloseModals}>×</button>
            </div>
            <div className="modal-body">
              <form className="add-course-form" onSubmit={handleEditCourseSubmit}>
                <div className="form-row">
                  <div className="form-group">
                    <label htmlFor="editCourseCode">Course Code *</label>
                    <input 
                      type="text" 
                      id="editCourseCode"
                      name="courseCode"
                      className="form-control"
                      defaultValue={selectedCourse.code}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label htmlFor="editCourseName">Course Name *</label>
                    <input 
                      type="text" 
                      id="editCourseName"
                      name="courseName"
                      className="form-control"
                      defaultValue={selectedCourse.name}
                      required
                    />
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label htmlFor="editLecturer">Lecturer *</label>
                    <input 
                      type="text" 
                      id="editLecturer"
                      name="lecturer"
                      className="form-control"
                      defaultValue={selectedCourse.lecturer}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label htmlFor="editLecturerEmail">Lecturer Email *</label>
                    <input 
                      type="email" 
                      id="editLecturerEmail"
                      name="lecturerEmail"
                      className="form-control"
                      defaultValue={selectedCourse.lecturerEmail}
                      required
                    />
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label htmlFor="editStream">Stream *</label>
                    <select id="editStream" name="stream" className="form-control" required>
                      <option value="">Select Stream</option>
                      <option value="Computer Science" selected={selectedCourse.stream === 'Computer Science'}>Computer Science</option>
                      <option value="Information Technology" selected={selectedCourse.stream === 'Information Technology'}>Information Technology</option>
                      <option value="Software Engineering" selected={selectedCourse.stream === 'Software Engineering'}>Software Engineering</option>
                      <option value="Data Science" selected={selectedCourse.stream === 'Data Science'}>Data Science</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label htmlFor="editStudents">Number of Students *</label>
                    <input 
                      type="number" 
                      id="editStudents"
                      name="students"
                      className="form-control"
                      defaultValue={selectedCourse.students}
                      min="1"
                      required
                    />
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label htmlFor="editSemester">Semester *</label>
                    <select id="editSemester" name="semester" className="form-control" required>
                      <option value="">Select Semester</option>
                      <option value="Fall 2024" selected={selectedCourse.semester === 'Fall 2024'}>Fall 2024</option>
                      <option value="Spring 2024" selected={selectedCourse.semester === 'Spring 2024'}>Spring 2024</option>
                      <option value="Summer 2024" selected={selectedCourse.semester === 'Summer 2024'}>Summer 2024</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label htmlFor="editCredits">Credits *</label>
                    <input 
                      type="number" 
                      id="editCredits"
                      name="credits"
                      className="form-control"
                      defaultValue={selectedCourse.credits}
                      min="1"
                      max="6"
                      required
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label htmlFor="editSchedule">Schedule *</label>
                  <input 
                    type="text" 
                    id="editSchedule"
                    name="schedule"
                    className="form-control"
                    defaultValue={selectedCourse.schedule}
                    required
                  />
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label htmlFor="editClassroom">Classroom *</label>
                    <input 
                      type="text" 
                      id="editClassroom"
                      name="classroom"
                      className="form-control"
                      defaultValue={selectedCourse.classroom}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label htmlFor="editPrerequisites">Prerequisites</label>
                    <input 
                      type="text" 
                      id="editPrerequisites"
                      name="prerequisites"
                      className="form-control"
                      defaultValue={selectedCourse.prerequisites}
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label htmlFor="editDescription">Course Description</label>
                  <textarea 
                    id="editDescription"
                    name="description"
                    className="form-control"
                    rows="3"
                    defaultValue={selectedCourse.description}
                  ></textarea>
                </div>

                <div className="modal-footer">
                  <button type="button" className="btn btn-secondary" onClick={handleCloseModals}>
                    Cancel
                  </button>
                  <button type="submit" className="btn btn-warning">
                    Update Course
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

export default PRLCourses;