const { Sequelize } = require('sequelize');
require('dotenv').config();

console.log('🔧 Loading database configuration...');
console.log('🌐 Environment:', process.env.NODE_ENV);

/**
 * Build database URL with comprehensive error handling and fallbacks
 * Priority: DATABASE_URL (for production) > Individual environment variables (for development)
 */
const getDatabaseUrl = () => {
  // Use DATABASE_URL if provided (Render, Heroku, etc.)
  if (process.env.DATABASE_URL) {
    console.log('📊 Using DATABASE_URL from environment variables');
    return process.env.DATABASE_URL;
  }
  
  // Fallback: Build URL from individual environment variables for development
  const dbConfig = {
    user: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASSWORD || '',
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT || '5432',
    database: process.env.DB_NAME || 'luct_reporting'
  };
  
  // Construct PostgreSQL connection string
  const builtUrl = `postgresql://${dbConfig.user}:${dbConfig.password}@${dbConfig.host}:${dbConfig.port}/${dbConfig.database}`;
  
  console.log('📊 Database Config:', {
    host: dbConfig.host,
    port: dbConfig.port,
    database: dbConfig.database,
    user: dbConfig.user,
    usingUrl: false // Using individual config, not DATABASE_URL
  });
  
  return builtUrl;
};

const databaseUrl = getDatabaseUrl();

/**
 * Create Sequelize instance with optimized configuration for both development and production
 */
const sequelize = new Sequelize(databaseUrl, {
  dialect: 'postgres',           // Specify PostgreSQL as the database
  protocol: 'postgres',          // Use PostgreSQL protocol
  dialectOptions: {
    // SSL configuration for production environments
    ssl: process.env.NODE_ENV === 'production' ? {
      require: true,             // Require SSL in production
      rejectUnauthorized: false  // Allow self-signed certificates (common in cloud providers)
    } : false                    // No SSL in development
  },
  // Log SQL queries only in development for debugging
  logging: process.env.NODE_ENV === 'development' ? console.log : false,
  // Connection pool configuration for better performance
  pool: {
    max: 10,                     // Maximum number of connections in pool
    min: 0,                      // Minimum number of connections in pool
    acquire: 60000,              // Maximum time (ms) to acquire connection (increased for cold starts)
    idle: 10000                  // Maximum time (ms) a connection can be idle before being released
  },
  // Retry configuration for connection failures
  retry: {
    max: 3,                      // Maximum number of retry attempts
    timeout: 30000               // Timeout between retries (ms)
  },
  // Additional connection options
  define: {
    timestamps: true,            // Automatically add createdAt and updatedAt timestamps
    underscored: true            // Use snake_case for column names
  }
});

console.log('✅ Sequelize instance created successfully');

/**
 * Test database connection asynchronously
 * This runs in the background and doesn't block server startup
 */
sequelize.authenticate()
  .then(() => {
    console.log('✅ Database connection established successfully');
  })
  .catch(err => {
    console.error('❌ Unable to connect to the database:', err.message);
    // Provide environment-specific troubleshooting tips
    if (process.env.NODE_ENV === 'production') {
      console.log('💡 Render Deployment Tip: Check DATABASE_URL environment variable in Render dashboard');
      console.log('💡 Ensure PostgreSQL database is provisioned and linked to your service');
    } else {
      console.log('💡 Development Tip: Make sure PostgreSQL is running on localhost:5432');
      console.log('💡 Check DB credentials in .env file match your local PostgreSQL setup');
    }
  });

module.exports = sequelize;