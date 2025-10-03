const express = require('express');
const router = express.Router();

// Mock users data (in real app, this would be a database)
let users = [
  { id: 1, email: 'student@luct.com', role: 'student', name: 'John Student' },
  { id: 2, email: 'lecturer@luct.com', role: 'lecturer', name: 'Dr. Smith' }
];

// Authentication middleware
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({
      success: false,
      message: 'Access token required'
    });
  }

  next();
};

// Authorization middleware (admin roles only)
const authorizeAdmin = (req, res, next) => {
  const userRole = req.headers['x-user-role'];
  
  if (!['program_leader', 'prl'].includes(userRole)) {
    return res.status(403).json({
      success: false,
      message: 'Insufficient permissions to access user data'
    });
  }
  
  next();
};

// GET all users (admin only)
router.get('/', authenticateToken, authorizeAdmin, (req, res) => {
  try {
    // Remove sensitive information from response
    const safeUsers = users.map(user => {
      const { password, ...userWithoutPassword } = user;
      return userWithoutPassword;
    });

    res.json({
      success: true,
      message: 'Users retrieved successfully',
      data: safeUsers,
      count: safeUsers.length
    });
  } catch (error) {
    console.error('Get users error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error while retrieving users'
    });
  }
});

// GET user by ID
router.get('/:id', authenticateToken, (req, res) => {
  try {
    const userId = parseInt(req.params.id);
    const requestingUserId = parseInt(req.headers['x-user-id']);
    const requestingUserRole = req.headers['x-user-role'];
    
    if (isNaN(userId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid user ID format'
      });
    }

    // Users can only access their own data unless they're admin
    if (userId !== requestingUserId && !['program_leader', 'prl'].includes(requestingUserRole)) {
      return res.status(403).json({
        success: false,
        message: 'Access denied to this user data'
      });
    }

    const user = users.find(u => u.id === userId);
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: `User with ID ${userId} not found`
      });
    }

    // Remove password from response
    const { password, ...userWithoutPassword } = user;

    res.json({
      success: true,
      message: 'User retrieved successfully',
      data: userWithoutPassword
    });
  } catch (error) {
    console.error('Get user error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error while retrieving user'
    });
  }
});

// GET current user profile
router.get('/profile/me', authenticateToken, (req, res) => {
  try {
    const userId = parseInt(req.headers['x-user-id']);
    const user = users.find(u => u.id === userId);
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Remove password from response
    const { password, ...userWithoutPassword } = user;

    res.json({
      success: true,
      message: 'Profile retrieved successfully',
      data: userWithoutPassword
    });
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error while retrieving profile'
    });
  }
});

module.exports = router;