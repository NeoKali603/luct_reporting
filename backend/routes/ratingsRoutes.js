const express = require('express');
const router = express.Router();

// Mock database for ratings
let ratings = [
  {
    id: 1,
    lecturer_id: 8,
    course_name: 'Mathematics 101',
    class_name: 'MATH101-A',
    rating: 4.5,
    feedback: 'Excellent teaching methodology and clear explanations',
    student_count: 35,
    date: '2024-01-15',
    created_at: new Date()
  },
  {
    id: 2,
    lecturer_id: 8,
    course_name: 'Computer Science Fundamentals',
    class_name: 'CS101-B',
    rating: 4.2,
    feedback: 'Good course content and practical examples',
    student_count: 30,
    date: '2024-01-16',
    created_at: new Date()
  },
  {
    id: 3,
    lecturer_id: 8,
    course_name: 'Physics 101',
    class_name: 'PHY101-A',
    rating: 4.7,
    feedback: 'Great demonstrations and engaging lectures',
    student_count: 25,
    date: '2024-01-17',
    created_at: new Date()
  }
];

// ✅ SIMPLIFIED: Remove authentication for development
const allowAll = (req, res, next) => {
  console.log('✅ Allowing access to ratings API');
  next();
};

// GET all ratings
router.get('/', allowAll, (req, res) => {
  try {
    console.log('⭐ Fetching all ratings');
    res.json({
      success: true,
      message: 'Ratings retrieved successfully',
      data: ratings,
      count: ratings.length
    });
  } catch (error) {
    console.error('Error fetching ratings:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// GET ratings for a specific lecturer
router.get('/lecturer/:lecturerId', allowAll, (req, res) => {
  try {
    const lecturerId = parseInt(req.params.lecturerId);
    console.log('👨‍🏫 Fetching ratings for lecturer:', lecturerId);
    
    const lecturerRatings = ratings.filter(rating => rating.lecturer_id === lecturerId);
    
    console.log(`⭐ Found ${lecturerRatings.length} ratings for lecturer ${lecturerId}`);
    
    // Calculate average rating
    const averageRating = lecturerRatings.length > 0 
      ? parseFloat((lecturerRatings.reduce((sum, r) => sum + r.rating, 0) / lecturerRatings.length).toFixed(1))
      : 0;
    
    res.json({
      success: true,
      message: 'Ratings retrieved successfully',
      data: lecturerRatings,
      averageRating,
      count: lecturerRatings.length
    });
  } catch (error) {
    console.error('Error fetching lecturer ratings:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// GET rating by ID
router.get('/:id', allowAll, (req, res) => {
  try {
    const ratingId = parseInt(req.params.id);
    console.log('🔍 Fetching rating:', ratingId);
    
    const rating = ratings.find(r => r.id === ratingId);
    
    if (!rating) {
      return res.status(404).json({
        success: false,
        message: 'Rating not found'
      });
    }
    
    res.json({
      success: true,
      message: 'Rating retrieved successfully',
      data: rating
    });
  } catch (error) {
    console.error('Error fetching rating:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// POST create new rating
router.post('/', allowAll, (req, res) => {
  try {
    const {
      lecturer_id,
      course_name,
      class_name,
      rating,
      feedback,
      student_count
    } = req.body;
    
    console.log('⭐ Creating new rating for course:', course_name);
    
    // Validate required fields
    if (!lecturer_id || !course_name || !rating) {
      return res.status(400).json({
        success: false,
        message: 'Missing required fields: lecturer_id, course_name, and rating are required'
      });
    }
    
    const newRating = {
      id: ratings.length > 0 ? Math.max(...ratings.map(r => r.id)) + 1 : 1,
      lecturer_id: parseInt(lecturer_id),
      course_name,
      class_name: class_name || '',
      rating: parseFloat(rating),
      feedback: feedback || '',
      student_count: student_count ? parseInt(student_count) : 0,
      date: new Date().toISOString().split('T')[0],
      created_at: new Date()
    };
    
    ratings.push(newRating);
    
    console.log('✅ Rating created successfully with ID:', newRating.id);
    
    res.status(201).json({
      success: true,
      message: 'Rating created successfully',
      data: newRating
    });
  } catch (error) {
    console.error('Error creating rating:', error);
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
    message: 'Ratings API is working',
    timestamp: new Date().toISOString(),
    totalRatings: ratings.length,
    endpoints: [
      'GET /api/ratings',
      'GET /api/ratings/lecturer/:id',
      'GET /api/ratings/:id',
      'POST /api/ratings'
    ]
  });
});

module.exports = router;