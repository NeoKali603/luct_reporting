const express = require('express');
const router = express.Router();

// Mock database (replace with actual database)
let classes = [
  {
    id: 1,
    lecturer_id: 2,
    name: 'Mathematics 101',
    code: 'MATH101',
    schedule: 'Mon 10:00 AM',
    students: 45,
    course_description: 'Introduction to basic mathematics',
    room: 'Room 101',
    credits: 3,
    created_at: new Date(),
    updated_at: new Date()
  },
  {
    id: 2,
    lecturer_id: 2,
    name: 'Computer Science Fundamentals',
    code: 'CS101',
    schedule: 'Tue 2:00 PM',
    students: 38,
    course_description: 'Fundamental concepts of computer science',
    room: 'Lab 201',
    credits: 4,
    created_at: new Date(),
    updated_at: new Date()
  }
];

// GET all classes for a lecturer
router.get('/lecturer/:lecturerId', (req, res) => {
  try {
    const lecturerId = parseInt(req.params.lecturerId);
    const lecturerClasses = classes.filter(cls => cls.lecturer_id === lecturerId);
    
    res.json({
      success: true,
      message: 'Classes retrieved successfully',
      data: lecturerClasses
    });
  } catch (error) {
    console.error('Error fetching classes:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// GET class by ID
router.get('/:id', (req, res) => {
  try {
    const classId = parseInt(req.params.id);
    const classItem = classes.find(cls => cls.id === classId);
    
    if (!classItem) {
      return res.status(404).json({
        success: false,
        message: 'Class not found'
      });
    }
    
    res.json({
      success: true,
      message: 'Class retrieved successfully',
      data: classItem
    });
  } catch (error) {
    console.error('Error fetching class:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// PUT update class
router.put('/:id', (req, res) => {
  try {
    const classId = parseInt(req.params.id);
    const classIndex = classes.findIndex(cls => cls.id === classId);
    
    if (classIndex === -1) {
      return res.status(404).json({
        success: false,
        message: 'Class not found'
      });
    }
    
    const updatedClass = {
      ...classes[classIndex],
      ...req.body,
      updated_at: new Date()
    };
    
    classes[classIndex] = updatedClass;
    
    res.json({
      success: true,
      message: 'Class updated successfully',
      data: updatedClass
    });
  } catch (error) {
    console.error('Error updating class:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// POST create new class
router.post('/', (req, res) => {
  try {
    const { lecturer_id, name, code, schedule, students, course_description, room, credits } = req.body;
    
    const newClass = {
      id: classes.length + 1,
      lecturer_id,
      name,
      code,
      schedule,
      students: students || 0,
      course_description: course_description || '',
      room: room || '',
      credits: credits || 3,
      created_at: new Date(),
      updated_at: new Date()
    };
    
    classes.push(newClass);
    
    res.status(201).json({
      success: true,
      message: 'Class created successfully',
      data: newClass
    });
  } catch (error) {
    console.error('Error creating class:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// DELETE class
router.delete('/:id', (req, res) => {
  try {
    const classId = parseInt(req.params.id);
    const classIndex = classes.findIndex(cls => cls.id === classId);
    
    if (classIndex === -1) {
      return res.status(404).json({
        success: false,
        message: 'Class not found'
      });
    }
    
    classes.splice(classIndex, 1);
    
    res.json({
      success: true,
      message: 'Class deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting class:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

module.exports = router;