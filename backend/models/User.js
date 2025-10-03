const pool = require('../config/db');

class User {
  static async findByUsername(username) {
    const result = await pool.query(
      'SELECT * FROM users WHERE username = $1',
      [username]
    );
    return result.rows[0];
  }

  static async findByEmail(email) {
    const result = await pool.query(
      'SELECT * FROM users WHERE email = $1',
      [email]
    );
    return result.rows[0];
  }

  static async create(userData) {
    const { username, email, password, role, faculty_name } = userData;
    const result = await pool.query(
      `INSERT INTO users (username, email, password, role, faculty_name) 
       VALUES ($1, $2, $3, $4, $5) RETURNING *`,
      [username, email, password, role, faculty_name]
    );
    return result.rows[0];
  }

  static async findById(id) {
    const result = await pool.query(
      'SELECT id, username, email, role, faculty_name FROM users WHERE id = $1',
      [id]
    );
    return result.rows[0];
  }
}

module.exports = User;