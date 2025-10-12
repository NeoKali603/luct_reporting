const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
const sequelize = require('./config/db');

const app = express();

/**
 * ENHANCED CORS Configuration
 * Handles cross-origin requests for both development and production
 */
app.use(cors({
  origin: function (origin, callback) {
    // List of allowed origins for production
    const allowedOrigins = [
      'http://localhost:3000',           // Create React App default
      'http://localhost:3001',           // Alternative React port
      'http://localhost:5173',           // Vite default development server
      'https://luct-reporting.vercel.app', // Production frontend on Vercel
      'https://luct-reporting-backend.onrender.com' // Backend itself (for API calls)
    ];
    
    // Allow requests with no origin (mobile apps, curl, server-to-server, Postman)
    if (!origin) return callback(null, true);
    
    // Development: Allow all localhost origins for flexibility
    if (process.env.NODE_ENV === 'development') {
      if (origin.includes('localhost') || origin.includes('127.0.0.1')) {
        return callback(null, true);
      }
    }
    
    // Production: Strict origin checking
    if (allowedOrigins.includes(origin)) {
      return callback(null, true);
    } else {
      console.log('🚫 Blocked by CORS:', origin);
      // Development: Be more permissive for testing
      if (process.env.NODE_ENV === 'development') {
        console.log('⚠️  Allowing in development mode');
        return callback(null, true);
      }
      return callback(new Error('Not allowed by CORS'), false);
    }
  },
  credentials: true,                      // Allow cookies and authentication headers
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS', 'PATCH'], // Allowed HTTP methods
  allowedHeaders: [                       // Allowed request headers
    'Content-Type', 
    'Authorization', 
    'X-Requested-With',
    'Accept',
    'Origin',
    'Access-Control-Request-Method',
    'Access-Control-Request-Headers'
  ],
  exposedHeaders: [                       // Headers exposed to the client
    'Content-Range',
    'X-Content-Range'
  ],
  maxAge: 86400                          // Cache preflight requests for 24 hours
}));

/**
 * Handle preflight requests globally
 * OPTIONS requests are sent by browsers before actual requests for CORS
 */
app.options('*', cors());

// Middleware for parsing JSON and URL-encoded data
app.use(express.json({ limit: '10mb' }));    // Increased limit for file uploads
app.use(express.urlencoded({ extended: true }));

/**
 * Database connection with comprehensive error handling
 * This initializes the database connection and syncs models
 */
console.log('🔄 Initializing database connection...');
sequelize.authenticate()
  .then(() => {
    console.log('✅ PostgreSQL connected successfully');
    /**
     * Sync database models with the database
     * alter: true in development - safely alters tables to match models
     * alter: false in production - prevents accidental data loss
     */
    return sequelize.sync({ 
      alter: process.env.NODE_ENV === 'development',
      force: false // NEVER use force: true in production (drops all tables!)
    });
  })
  .then(() => console.log('✅ Database synced successfully'))
  .catch(err => {
    console.error('❌ Database connection failed:', err.message);
    // Environment-specific troubleshooting guidance
    if (process.env.NODE_ENV === 'production') {
      console.log('💡 Render Tip: Check DATABASE_URL in environment variables');
      console.log('💡 Ensure database is properly provisioned and accessible');
    } else {
      console.log('💡 Development Tip: Verify PostgreSQL is running and credentials are correct');
    }
  });

/**
 * Debug route files - ensures all route files are properly loaded
 */
console.log('\n=== Route Files Check ===');
const routesDir = path.join(__dirname, 'routes');
if (fs.existsSync(routesDir)) {
  const files = fs.readdirSync(routesDir);
  console.log('📁 Found route files:');
  files.forEach(file => console.log('   -', file));
} else {
  console.log('❌ Routes folder does not exist!');
}
console.log('=========================\n');

/**
 * Dynamic route loader with error handling
 * @param {string} routePath - Path to the route file
 * @param {string} routeName - API endpoint name
 * @returns {boolean} - Success status
 */
const loadRoute = (routePath, routeName) => {
  try {
    const fullPath = path.join(__dirname, 'routes', routePath);
    if (fs.existsSync(fullPath)) {
      const route = require(`./routes/${routePath.replace('.js', '')}`);
      app.use(`/api/${routeName}`, route);
      console.log(`✅ ${routeName} routes loaded from ${routePath}`);
      return true;
    } else {
      console.log(`⚠️ ${routeName} routes skipped (${routePath} not found)`);
      return false;
    }
  } catch (error) {
    console.error(`❌ Error loading ${routeName} routes:`, error.message);
    return false;
  }
};

// Load all API routes
loadRoute('authRoutes.js', 'auth');        // Authentication routes (login, register)
loadRoute('classRoutes.js', 'classes');    // Class management routes
loadRoute('reportRoutes.js', 'reports');   // Report creation and management
loadRoute('userRoutes.js', 'users');       // User management routes
loadRoute('ratingsRoutes.js', 'ratings');  // Rating system routes

/**
 * Enhanced Health check route
 * Provides comprehensive system status information
 */
app.get('/api/health', async (req, res) => {
  try {
    await sequelize.authenticate();
    res.json({
      success: true,
      message: 'LUCT Reporting System API is running',
      database: 'connected',
      environment: process.env.NODE_ENV,
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      cors: {
        enabled: true,
        credentials: true,
        methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS', 'PATCH']
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'API is running but database connection failed',
      database: 'disconnected',
      environment: process.env.NODE_ENV,
      error: process.env.NODE_ENV === 'development' ? error.message : undefined,
      timestamp: new Date().toISOString()
    });
  }
});

/**
 * Database test endpoint
 * Verifies database connectivity and provides database information
 */
app.get('/api/test-db', async (req, res) => {
  try {
    await sequelize.authenticate();
    const [results] = await sequelize.query('SELECT version()');
    res.json({ 
      success: true,
      message: 'Database connection successful',
      database: {
        version: results[0]?.version,
        name: process.env.DB_NAME || 'from DATABASE_URL'
      }
    });
  } catch (error) {
    res.status(500).json({ 
      success: false,
      error: 'Database connection failed', 
      details: process.env.NODE_ENV === 'development' ? error.message : 'Check database configuration',
      environment: process.env.NODE_ENV
    });
  }
});

/**
 * CORS test endpoint
 * Useful for debugging CORS issues during development
 */
app.get('/api/cors-test', (req, res) => {
  res.json({
    success: true,
    message: 'CORS is working!',
    origin: req.headers.origin || 'No origin header',
    environment: process.env.NODE_ENV,
    timestamp: new Date().toISOString()
  });
});

/**
 * Production static file serving
 * Serves the built React frontend in production environment
 */
if (process.env.NODE_ENV === 'production') {
  app.use(express.static(path.join(__dirname, '../frontend/dist')));
  
  // Catch-all handler: send React app for any unmatched routes
  app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, '../frontend/dist', 'index.html'));
  });
}

/**
 * Global error handling middleware
 * Catches all unhandled errors and returns consistent error responses
 */
app.use((error, req, res, next) => {
  console.error('🚨 Unhandled error:', error);
  
  // Handle CORS errors specifically with detailed information
  if (error.message.includes('CORS')) {
    return res.status(403).json({
      success: false,
      message: 'CORS Error: Origin not allowed',
      origin: req.headers.origin,
      allowedOrigins: [
        'http://localhost:3000', 
        'http://localhost:5173',
        'https://luct-reporting.vercel.app'
      ]
    });
  }
  
  // Generic error response
  res.status(500).json({
    success: false,
    message: 'Internal server error',
    error: process.env.NODE_ENV === 'development' ? error.message : undefined,
    timestamp: new Date().toISOString()
  });
});

/**
 * 404 handler for API routes
 * Returns consistent 404 responses for unmatched API endpoints
 */
app.use('/api/*', (req, res) => {
  res.status(404).json({
    success: false,
    message: 'API endpoint not found',
    path: req.originalUrl
  });
});

/**
 * Server startup configuration
 */
const PORT = process.env.PORT || 5000;

app.listen(PORT, '0.0.0.0', () => {
  console.log(`\n🚀 Server successfully started!`);
  console.log(`📍 Port: ${PORT}`);
  console.log(`🌍 Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log(`🔧 CORS: Enabled with credentials`);
  console.log(`🔄 Local: http://localhost:${PORT}`);
  console.log(`❤️  Health: http://localhost:${PORT}/api/health`);
  console.log(`🔍 CORS Test: http://localhost:${PORT}/api/cors-test`);
  console.log(`📊 API Base: http://localhost:${PORT}/api`);
  console.log(`✅ Ready for production deployment!`);
});