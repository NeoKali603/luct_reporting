const express = require('express');
const router = express.Router();

// Mock database
let reports = [
  {
    id: 1,
    lecturer_id: 8,
    course_name: 'Mathematics 101',
    class_name: 'MATH101-A',
    date_of_lecture: '2024-01-15',
    topic_taught: 'Introduction to Calculus',
    actual_students_present: 35,
    total_registered_students: 45,
    lecturer_name: 'babe',
    start_time: '10:00',
    end_time: '11:30',
    comments: 'Good student participation today',
    attendance_rate: 77.8, // Added calculated field
    created_at: new Date(),
    updated_at: new Date()
  },
  {
    id: 2,
    lecturer_id: 8,
    course_name: 'Computer Science Fundamentals',
    class_name: 'CS101-B',
    date_of_lecture: '2024-01-16',
    topic_taught: 'Data Structures and Algorithms',
    actual_students_present: 30,
    total_registered_students: 38,
    lecturer_name: 'babe',
    start_time: '14:00',
    end_time: '15:30',
    comments: 'Covered linked lists and arrays',
    attendance_rate: 78.9, // Added calculated field
    created_at: new Date(),
    updated_at: new Date()
  },
  {
    id: 3,
    lecturer_id: 8,
    course_name: 'Physics 101',
    class_name: 'PHY101-A',
    date_of_lecture: '2024-01-17',
    topic_taught: 'Newtonian Mechanics',
    actual_students_present: 25,
    total_registered_students: 30,
    lecturer_name: 'babe',
    start_time: '09:00',
    end_time: '10:30',
    comments: 'Basic physics principles',
    attendance_rate: 83.3, // Added calculated field
    created_at: new Date(),
    updated_at: new Date()
  }
];

// ✅ SIMPLIFIED: Remove authentication for development
const allowAll = (req, res, next) => {
  console.log('✅ Allowing access to reports API');
  next();
};

// Helper function to calculate attendance rate
const calculateAttendanceRate = (actual, total) => {
  return total > 0 ? parseFloat(((actual / total) * 100).toFixed(1)) : 0;
};

// GET all reports
router.get('/', allowAll, (req, res) => {
  try {
    console.log('📋 Fetching all reports');
    res.json({
      success: true,
      message: 'Reports retrieved successfully',
      data: reports,
      count: reports.length
    });
  } catch (error) {
    console.error('Error fetching reports:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// GET all reports for a lecturer
router.get('/lecturer/:lecturerId', allowAll, (req, res) => {
  try {
    const lecturerId = parseInt(req.params.lecturerId);
    console.log('👨‍🏫 Fetching reports for lecturer:', lecturerId);
    
    const lecturerReports = reports.filter(report => report.lecturer_id === lecturerId);
    
    console.log(`📊 Found ${lecturerReports.length} reports for lecturer ${lecturerId}`);
    
    res.json({
      success: true,
      message: 'Reports retrieved successfully',
      data: lecturerReports,
      count: lecturerReports.length
    });
  } catch (error) {
    console.error('Error fetching lecturer reports:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// GET report by ID
router.get('/:id', allowAll, (req, res) => {
  try {
    const reportId = parseInt(req.params.id);
    console.log('🔍 Fetching report:', reportId);
    
    const report = reports.find(r => r.id === reportId);
    
    if (!report) {
      return res.status(404).json({
        success: false,
        message: 'Report not found'
      });
    }
    
    res.json({
      success: true,
      message: 'Report retrieved successfully',
      data: report
    });
  } catch (error) {
    console.error('Error fetching report:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// PUT update report
router.put('/:id', allowAll, (req, res) => {
  try {
    const reportId = parseInt(req.params.id);
    console.log('✏️ Updating report:', reportId, 'with data:', req.body);
    
    const reportIndex = reports.findIndex(r => r.id === reportId);
    
    if (reportIndex === -1) {
      return res.status(404).json({
        success: false,
        message: 'Report not found'
      });
    }
    
    // Calculate attendance rate if student numbers are provided
    let attendance_rate = reports[reportIndex].attendance_rate;
    if (req.body.actual_students_present !== undefined && req.body.total_registered_students !== undefined) {
      attendance_rate = calculateAttendanceRate(
        req.body.actual_students_present,
        req.body.total_registered_students
      );
    }
    
    const updatedReport = {
      ...reports[reportIndex],
      ...req.body,
      attendance_rate,
      updated_at: new Date()
    };
    
    reports[reportIndex] = updatedReport;
    
    console.log('✅ Report updated successfully:', reportId);
    
    res.json({
      success: true,
      message: 'Report updated successfully',
      data: updatedReport
    });
  } catch (error) {
    console.error('Error updating report:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// POST create new report
router.post('/', allowAll, (req, res) => {
  try {
    const {
      course_name,
      class_name,
      date_of_lecture,
      topic_taught,
      actual_students_present,
      total_registered_students,
      lecturer_name,
      start_time,
      end_time,
      comments
    } = req.body;
    
    console.log('📝 Creating new report:', { course_name, class_name });
    
    // Validate required fields
    if (!course_name || !class_name || !date_of_lecture || !topic_taught) {
      return res.status(400).json({
        success: false,
        message: 'Missing required fields: course_name, class_name, date_of_lecture, and topic_taught are required'
      });
    }
    
    const attendance_rate = calculateAttendanceRate(
      parseInt(actual_students_present) || 0,
      parseInt(total_registered_students) || 1
    );
    
    const newReport = {
      id: reports.length > 0 ? Math.max(...reports.map(r => r.id)) + 1 : 1,
      lecturer_id: 8, // Default to your user ID
      course_name,
      class_name,
      date_of_lecture,
      topic_taught,
      actual_students_present: parseInt(actual_students_present) || 0,
      total_registered_students: parseInt(total_registered_students) || 0,
      lecturer_name: lecturer_name || 'babe',
      start_time: start_time || '',
      end_time: end_time || '',
      comments: comments || '',
      attendance_rate,
      created_at: new Date(),
      updated_at: new Date()
    };
    
    reports.push(newReport);
    
    console.log('✅ Report created successfully with ID:', newReport.id);
    
    res.status(201).json({
      success: true,
      message: 'Report created successfully',
      data: newReport
    });
  } catch (error) {
    console.error('Error creating report:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// DELETE report
router.delete('/:id', allowAll, (req, res) => {
  try {
    const reportId = parseInt(req.params.id);
    console.log('🗑️ Deleting report:', reportId);
    
    const reportIndex = reports.findIndex(r => r.id === reportId);
    
    if (reportIndex === -1) {
      return res.status(404).json({
        success: false,
        message: 'Report not found'
      });
    }
    
    const deletedReport = reports[reportIndex];
    reports.splice(reportIndex, 1);
    
    console.log('✅ Report deleted successfully:', reportId);
    
    res.json({
      success: true,
      message: 'Report deleted successfully',
      data: deletedReport
    });
  } catch (error) {
    console.error('Error deleting report:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// Health check endpoint
router.get('/health/check', (req, res) => {
  res.json({
    success: true,
    message: 'Reports API is working',
    timestamp: new Date().toISOString(),
    totalReports: reports.length,
    endpoints: [
      'GET /api/reports',
      'GET /api/reports/lecturer/:id',
      'GET /api/reports/:id',
      'POST /api/reports',
      'PUT /api/reports/:id',
      'DELETE /api/reports/:id'
    ]
  });
});

module.exports = router;