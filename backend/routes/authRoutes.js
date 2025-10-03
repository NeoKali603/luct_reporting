const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

// Mock user database with pre-populated test users
let users = [
  {
    id: 1,
    username: 'student',
    email: 'student@luct.com',
    password: '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', // password123
    role: 'student',
    name: 'John Student',
    faculty_name: 'Faculty of Computing',
    createdAt: new Date()
  },
  {
    id: 2,
    username: 'lecturer',
    email: 'lecturer@luct.com',
    password: '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', // password123
    role: 'lecturer',
    name: 'Dr. Sarah Smith',
    faculty_name: 'Faculty of Computing',
    createdAt: new Date()
  },
  {
    id: 3,
    username: 'program_leader',
    email: 'program_leader@luct.com',
    password: '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', // password123
    role: 'program_leader',
    name: 'Prof. James Wilson',
    faculty_name: 'Faculty of Computing',
    createdAt: new Date()
  },
  {
    id: 4,
    username: 'prl',
    email: 'prl@luct.com',
    password: '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', // password123
    role: 'prl',
    name: 'Dr. Emily Brown',
    faculty_name: 'Faculty of Computing',
    createdAt: new Date()
  }
];

// Middleware to verify JWT token
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({
      success: false,
      message: 'Access token required'
    });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'luct-reporting-system-secret-key-2024');
    req.user = decoded;
    next();
  } catch (error) {
    return res.status(403).json({
      success: false,
      message: 'Invalid or expired token'
    });
  }
};

// Input validation middleware for register
const validateRegisterInput = (req, res, next) => {
  const { username, email, password, role, name, faculty_name } = req.body;
  
  console.log('Registration validation for:', { username, email, name, role, faculty_name });

  const errors = [];

  if (!username || username.trim() === '') errors.push('Username is required');
  if (!email || email.trim() === '') errors.push('Email is required');
  if (!password || password.trim() === '') errors.push('Password is required');
  if (!role || role.trim() === '') errors.push('Role is required');
  if (!name || name.trim() === '') errors.push('Name is required');
  if (!faculty_name || faculty_name.trim() === '') errors.push('Faculty name is required');

  if (errors.length > 0) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: errors
    });
  }

  // Email validation
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    errors.push('Please provide a valid email address');
  }

  // Role validation
  const validRoles = ['student', 'lecturer', 'program_leader', 'prl'];
  if (!validRoles.includes(role)) {
    errors.push('Invalid role. Must be: student, lecturer, program_leader, or prl');
  }

  // Password validation
  if (password.length < 6) {
    errors.push('Password must be at least 6 characters long');
  }

  if (errors.length > 0) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: errors
    });
  }

  next();
};

// Input validation middleware for login
const validateLoginInput = (req, res, next) => {
  const { username, password } = req.body;
  
  const errors = [];

  if (!username || username.trim() === '') errors.push('Username or email is required');
  if (!password || password.trim() === '') errors.push('Password is required');

  if (errors.length > 0) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: errors
    });
  }

  next();
};

// POST register
router.post('/register', validateRegisterInput, async (req, res) => {
  try {
    const { username, email, password, role, name, faculty_name } = req.body;

    console.log('Registration attempt for:', email);

    // Check if user already exists by email or username
    const existingUserByEmail = users.find(user => user.email === email);
    const existingUserByUsername = users.find(user => user.username === username);

    if (existingUserByEmail) {
      return res.status(409).json({
        success: false,
        message: 'User already exists with this email'
      });
    }

    if (existingUserByUsername) {
      return res.status(409).json({
        success: false,
        message: 'Username already taken'
      });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create user
    const newUser = {
      id: users.length + 1,
      username: username.trim(),
      email: email.trim(),
      password: hashedPassword,
      role: role.trim(),
      name: name.trim(),
      faculty_name: faculty_name.trim(),
      createdAt: new Date()
    };

    users.push(newUser);

    // Generate JWT token
    const token = jwt.sign(
      { 
        userId: newUser.id, 
        email: newUser.email, 
        role: newUser.role,
        username: newUser.username
      },
      process.env.JWT_SECRET || 'luct-reporting-system-secret-key-2024',
      { expiresIn: '24h' }
    );

    // Return user data without password
    const { password: _, ...userWithoutPassword } = newUser;

    console.log('User registered successfully:', newUser.email);

    res.status(201).json({
      success: true,
      message: 'User registered successfully',
      data: {
        token,
        user: userWithoutPassword
      }
    });

  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error during registration',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// POST login
router.post('/login', validateLoginInput, async (req, res) => {
  try {
    const { username, password } = req.body;

    console.log('Login attempt for:', username);

    // Find user by username or email
    const user = users.find(u => u.username === username || u.email === username);
    if (!user) {
      console.log('User not found:', username);
      return res.status(401).json({
        success: false,
        message: 'Invalid username/email or password'
      });
    }

    // Check password
    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      console.log('Invalid password for user:', username);
      return res.status(401).json({
        success: false,
        message: 'Invalid username/email or password'
      });
    }

    // Generate JWT token
    const token = jwt.sign(
      { 
        userId: user.id, 
        email: user.email, 
        role: user.role,
        username: user.username
      },
      process.env.JWT_SECRET || 'luct-reporting-system-secret-key-2024',
      { expiresIn: '24h' }
    );

    // Return user data without password
    const { password: _, ...userWithoutPassword } = user;

    console.log('Login successful for:', user.email, 'Role:', user.role);

    res.json({
      success: true,
      message: 'Login successful',
      data: {
        token,
        user: userWithoutPassword
      }
    });

  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error during login',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// GET profile
router.get('/profile', authenticateToken, (req, res) => {
  try {
    const user = users.find(u => u.id === req.user.userId);
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Return user data without password
    const { password, ...userWithoutPassword } = user;

    res.json({
      success: true,
      message: 'Profile retrieved successfully',
      data: userWithoutPassword
    });
  } catch (error) {
    console.error('Profile error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error while fetching profile'
    });
  }
});

// GET all users (admin only)
router.get('/users', authenticateToken, (req, res) => {
  try {
    // Check if user is admin
    if (!['program_leader', 'prl'].includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: 'Access denied. Admin privileges required.'
      });
    }

    // Return all users without passwords
    const usersWithoutPasswords = users.map(user => {
      const { password, ...userWithoutPassword } = user;
      return userWithoutPassword;
    });

    res.json({
      success: true,
      message: 'Users retrieved successfully',
      data: usersWithoutPasswords,
      count: usersWithoutPasswords.length
    });
  } catch (error) {
    console.error('Get users error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error while retrieving users'
    });
  }
});

module.exports = router;