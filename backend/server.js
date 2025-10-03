const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');

const app = express();

// Middleware
app.use(cors({
  origin: 'http://localhost:3000',
  credentials: true
}));
app.use(express.json());

// Debug route files
console.log('=== Route Files Check ===');
const routesDir = path.join(__dirname, 'routes');
if (fs.existsSync(routesDir)) {
  const files = fs.readdirSync(routesDir);
  console.log('Found files in routes folder:');
  files.forEach(file => console.log(' -', file));
} else {
  console.log('Routes folder does not exist!');
}
console.log('=========================');

// Load routes with correct file names
const loadRoute = (routePath, routeName) => {
  try {
    const fullPath = path.join(__dirname, 'routes', routePath);
    if (fs.existsSync(fullPath)) {
      const route = require(`./routes/${routePath.replace('.js', '')}`);
      app.use(`/api/${routeName}`, route);
      console.log(`✓ ${routeName} routes loaded from ${routePath}`);
      return true;
    } else {
      console.log(`- ${routeName} routes skipped (${routePath} not found)`);
      return false;
    }
  } catch (error) {
    console.error(`✗ Error loading ${routeName} routes from ${routePath}:`, error.message);
    return false;
  }
};

// Load routes with correct file names
loadRoute('authRoutes.js', 'auth');
loadRoute('classRoutes.js', 'classes');
loadRoute('reportRoutes.js', 'reports');
loadRoute('userRoutes.js', 'users');

// Health check route
app.get('/api/health', (req, res) => {
  res.json({
    success: true,
    message: 'LUCT Reporting System API is running',
    timestamp: new Date().toISOString()
  });
});

// Serve static files (if you have a frontend build)
app.use(express.static(path.join(__dirname, '../frontend/build')));

// Error handling middleware
app.use((error, req, res, next) => {
  console.error('Unhandled error:', error);
  res.status(500).json({
    success: false,
    message: 'Internal server error',
    error: process.env.NODE_ENV === 'development' ? error.message : undefined
  });
});

// 404 handler for API routes
app.use('/api/*', (req, res) => {
  res.status(404).json({
    success: false,
    message: 'API endpoint not found'
  });
});

// Serve React app for any other requests
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '../frontend/build', 'index.html'));
});

// Fix port issue - kill any process using port 5000 first
const PORT = process.env.PORT || 5000; // Changed to 5001 temporarily

// Function to kill process on port 5000
const killPortProcess = (port) => {
  const { exec } = require('child_process');
  const platform = process.platform;
  
  let command;
  if (platform === 'win32') {
    command = `netstat -ano | findstr :${port} | findstr LISTENING`;
  } else {
    command = `lsof -i :${port} | grep LISTEN`;
  }
  
  exec(command, (error, stdout) => {
    if (stdout) {
      console.log(`Process found on port ${port}. Killing it...`);
      if (platform === 'win32') {
        const pid = stdout.split('\n')[0].split(/\s+/)[4];
        exec(`taskkill /PID ${pid} /F`);
      } else {
        const pid = stdout.split('\n')[0].split(/\s+/)[1];
        exec(`kill -9 ${pid}`);
      }
    }
  });
};

// Kill any process on port 5000
killPortProcess(5000);

app.listen(PORT, () => {
  console.log(`\n🚀 Server running on port ${PORT}`);
  console.log(`📊 Health: http://localhost:${PORT}/api/health`);
  console.log(`🔐 Auth: http://localhost:${PORT}/api/auth`);
  console.log(`👥 Users: http://localhost:${PORT}/api/users`);
  console.log(`📚 Classes: http://localhost:${PORT}/api/classes`);
  console.log(`📋 Reports: http://localhost:${PORT}/api/reports`);
});