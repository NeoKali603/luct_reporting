const { Pool } = require('pg');
require('dotenv').config();

console.log('Starting database initialization...');

const pool = new Pool({
  user: process.env.DB_USER || 'postgres',
  host: process.env.DB_HOST || 'localhost',
  database: process.env.DB_NAME || 'luct_reporting',
  password: process.env.DB_PASSWORD || '',
  port: process.env.DB_PORT || 5432,
});

async function initializeDatabase() {
  console.log('Connecting to database...');
  const client = await pool.connect();
  
  try {
    console.log('Connected to database. Checking existing tables...');

    // Check if tables exist
    const tablesCheck = await client.query(`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public'
      ORDER BY table_name
    `);

    console.log(`Found ${tablesCheck.rows.length} existing tables:`);
    tablesCheck.rows.forEach(table => {
      console.log(` - ${table.table_name}`);
    });

    // If no tables exist, create them
    if (tablesCheck.rows.length === 0) {
      console.log('No tables found. Creating database structure...');
      await createTables(client);
      await insertInitialData(client);
      console.log('✅ Database initialized successfully!');
    } else {
      console.log('✅ Database already initialized. Skipping table creation.');
    }

  } catch (error) {
    console.error('❌ Error initializing database:', error.message);
    console.error(error.stack);
  } finally {
    client.release();
    console.log('Database connection released.');
    process.exit(0);
  }
}

async function createTables(client) {
  console.log('Creating tables...');
  
  const tables = [
    `CREATE TABLE IF NOT EXISTS faculties (
      id SERIAL PRIMARY KEY,
      name VARCHAR(100) NOT NULL UNIQUE,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )`,
    
    `CREATE TABLE IF NOT EXISTS users (
      id SERIAL PRIMARY KEY,
      email VARCHAR(255) UNIQUE NOT NULL,
      password VARCHAR(255) NOT NULL,
      role VARCHAR(50) NOT NULL CHECK (role IN ('student', 'lecturer', 'admin', 'faculty_head')),
      faculty_id INTEGER REFERENCES faculties(id),
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )`,
    
    `CREATE TABLE IF NOT EXISTS reports (
      id SERIAL PRIMARY KEY,
      title VARCHAR(255) NOT NULL,
      description TEXT,
      file_path VARCHAR(500),
      submitted_by INTEGER REFERENCES users(id),
      faculty_id INTEGER REFERENCES faculties(id),
      status VARCHAR(50) DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )`,
    
    `CREATE TABLE IF NOT EXISTS report_reviews (
      id SERIAL PRIMARY KEY,
      report_id INTEGER REFERENCES reports(id),
      reviewed_by INTEGER REFERENCES users(id),
      comments TEXT,
      status VARCHAR(50) NOT NULL CHECK (status IN ('approved', 'rejected')),
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )`
  ];

  for (let i = 0; i < tables.length; i++) {
    await client.query(tables[i]);
    console.log(`✅ Created table ${i + 1}/${tables.length}`);
  }
}

async function insertInitialData(client) {
  console.log('Inserting initial data...');
  
  await client.query(`
    INSERT INTO faculties (name) VALUES 
    ('Faculty of Science and Technology'),
    ('Faculty of Business Administration'),
    ('Faculty of Humanities'),
    ('Faculty of Education')
    ON CONFLICT (name) DO NOTHING
  `);
  console.log('✅ Inserted faculties');
  
  await client.query(`
    INSERT INTO users (email, password, role, faculty_id) 
    VALUES ('admin@luct.ac.zm', '$2b$10$defaultHashedPassword', 'admin', 1)
    ON CONFLICT (email) DO NOTHING
  `);
  console.log('✅ Inserted admin user');
}

// Check if this script is being run directly
if (require.main === module) {
  console.log('Script executed directly');
  initializeDatabase();
} else {
  console.log('Script required as module');
}

module.exports = { initializeDatabase, pool };