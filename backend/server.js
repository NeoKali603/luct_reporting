const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
const sequelize = require('./config/db');

const app = express();

// ✅ ENHANCED CORS Configuration
app.use(cors({
  origin: function (origin, callback) {
    const allowedOrigins = [
      'http://localhost:3000', 
      'http://localhost:3001',
      'http://localhost:5173', // Vite default
      'https://luct-reporting.vercel.app', // Your Vercel frontend
      'https://luct-reporting-backend.onrender.com' // Your Render backend (for frontend calls)
    ];
    
    // Allow requests with no origin (like mobile apps, curl requests, or server-to-server)
    if (!origin) return callback(null, true);
    
    // In development, allow all localhost origins
    if (process.env.NODE_ENV === 'development') {
      if (origin.includes('localhost') || origin.includes('127.0.0.1')) {
        return callback(null, true);
      }
    }
    
    if (allowedOrigins.includes(origin)) {
      return callback(null, true);
    } else {
      console.log('🚫 Blocked by CORS:', origin);
      // In development, be more permissive
      if (process.env.NODE_ENV === 'development') {
        console.log('⚠️  Allowing in development mode');
        return callback(null, true);
      }
      return callback(new Error('Not allowed by CORS'), false);
    }
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS', 'PATCH'],
  allowedHeaders: [
    'Content-Type', 
    'Authorization', 
    'X-Requested-With',
    'Accept',
    'Origin',
    'Access-Control-Request-Method',
    'Access-Control-Request-Headers'
  ],
  exposedHeaders: [
    'Content-Range',
    'X-Content-Range'
  ],
  maxAge: 86400 // 24 hours
}));

// Handle preflight requests globally
app.options('*', cors());

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Database connection with better error handling
console.log('🔄 Initializing database connection...');
sequelize.authenticate()
  .then(() => {
    console.log('✅ PostgreSQL connected successfully');
    // Don't force sync in production to avoid data loss
    return sequelize.sync({ alter: process.env.NODE_ENV === 'development' });
  })
  .then(() => console.log('✅ Database synced successfully'))
  .catch(err => {
    console.error('❌ Database connection failed:', err.message);
    if (process.env.NODE_ENV === 'production') {
      console.log('💡 Render Tip: Check DATABASE_URL in environment variables');
    }
  });

// Debug route files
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

// Load routes with error handling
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

// Load routes
loadRoute('authRoutes.js', 'auth');
loadRoute('classRoutes.js', 'classes');
loadRoute('reportRoutes.js', 'reports');
loadRoute('userRoutes.js', 'users');
loadRoute('ratingsRoutes.js', 'ratings'); // Added ratings routes

// Enhanced Health check route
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

// Enhanced Database test endpoint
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

// CORS test endpoint
app.get('/api/cors-test', (req, res) => {
  res.json({
    success: true,
    message: 'CORS is working!',
    origin: req.headers.origin || 'No origin header',
    environment: process.env.NODE_ENV,
    timestamp: new Date().toISOString()
  });
});

// Serve static files from frontend build
if (process.env.NODE_ENV === 'production') {
  app.use(express.static(path.join(__dirname, '../frontend/dist')));
  
  app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, '../frontend/dist', 'index.html'));
  });
}

// Enhanced error handling middleware
app.use((error, req, res, next) => {
  console.error('🚨 Unhandled error:', error);
  
  // Handle CORS errors specifically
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
  
  res.status(500).json({
    success: false,
    message: 'Internal server error',
    error: process.env.NODE_ENV === 'development' ? error.message : undefined,
    timestamp: new Date().toISOString()
  });
});

// 404 handler for API routes
app.use('/api/*', (req, res) => {
  res.status(404).json({
    success: false,
    message: 'API endpoint not found',
    path: req.originalUrl
  });
});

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