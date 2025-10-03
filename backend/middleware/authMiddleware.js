const jwt = require('jsonwebtoken');

// ✅ FIXED: Use same JWT secret as reports route
const JWT_SECRET = process.env.JWT_SECRET || 'luct_reporting_secret';

const authMiddleware = {
  authenticateToken(req, res, next) {
    console.log('=== AUTH MIDDLEWARE DEBUG ===');
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    console.log('🔐 Auth Check - Endpoint:', req.originalUrl);
    console.log('Token received:', token ? token.substring(0, 20) + '...' : 'NO TOKEN');

    if (!token) {
      console.log('❌ No token provided');
      return res.status(401).json({ 
        success: false,
        message: 'Access token required' 
      });
    }

    jwt.verify(token, JWT_SECRET, (err, user) => {
      if (err) {
        console.log('❌ Token verification failed:', err.message);
        console.log('JWT Secret being used:', JWT_SECRET);
        return res.status(403).json({ 
          success: false,
          message: 'Invalid or expired token' 
        });
      }
      
      console.log('✅ Token verified successfully');
      console.log('User from token:', user);
      req.user = user;
      next();
    });
  },

  authorizeRoles(...roles) {
    return (req, res, next) => {
      if (!req.user) {
        return res.status(401).json({ 
          success: false,
          message: 'Authentication required' 
        });
      }
      
      if (!roles.includes(req.user.role)) {
        return res.status(403).json({ 
          success: false,
          message: 'Insufficient permissions' 
        });
      }
      next();
    };
  },

  // ✅ ADDED: Optional authentication for public endpoints
  optionalAuth(req, res, next) {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (token) {
      jwt.verify(token, JWT_SECRET, (err, user) => {
        if (!err) {
          req.user = user;
        }
      });
    }
    next();
  }
};

module.exports = authMiddleware;