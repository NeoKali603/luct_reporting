const { Sequelize } = require('sequelize');
require('dotenv').config();

console.log('🔧 Loading database configuration...');
console.log('🌐 Environment:', process.env.NODE_ENV);

// Build the database URL from your environment variables
const databaseUrl = process.env.DATABASE_URL || 
  `postgresql://${process.env.DB_USER}:${process.env.DB_PASSWORD}@${process.env.DB_HOST}:${process.env.DB_PORT}/${process.env.DB_NAME}`;

console.log('📊 Database Config:', {
  host: process.env.DB_HOST || 'from DATABASE_URL',
  port: process.env.DB_PORT || 'from DATABASE_URL',
  database: process.env.DB_NAME || 'from DATABASE_URL',
  usingUrl: !!process.env.DATABASE_URL
});

// Create Sequelize instance
const sequelize = new Sequelize(databaseUrl, {
  dialect: 'postgres',
  protocol: 'postgres',
  dialectOptions: {
    ssl: process.env.NODE_ENV === 'production' ? {
      require: true,
      rejectUnauthorized: false
    } : false
  },
  logging: process.env.NODE_ENV === 'development' ? console.log : false,
  pool: {
    max: 10, // Increased for production
    min: 0,
    acquire: 60000, // Increased for cold starts
    idle: 10000
  },
  retry: {
    max: 3, // Retry connection on failure
    timeout: 30000
  }
});

console.log('✅ Sequelize instance created successfully');

// Test the connection (but don't block server start)
sequelize.authenticate()
  .then(() => {
    console.log('✅ Database connection established successfully');
  })
  .catch(err => {
    console.error('❌ Unable to connect to the database:', err.message);
    if (process.env.NODE_ENV === 'production') {
      console.log('💡 Render Deployment Tip: Check DATABASE_URL environment variable');
    } else {
      console.log('💡 Make sure PostgreSQL is running and credentials are correct');
    }
  });

module.exports = sequelize;