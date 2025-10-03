const pool = require('../config/db');

class Class {
  static async create(classData) {
    const {
      class_name,
      faculty_name,
      course_name,
      course_code,
      total_registered_students,
      venue,
      scheduled_time,
      lecturer_name
    } = classData;

    const result = await pool.query(
      `INSERT INTO classes (
        class_name, faculty_name, course_name, course_code,
        total_registered_students, venue, scheduled_time, lecturer_name
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING *`,
      [
        class_name, faculty_name, course_name, course_code,
        total_registered_students, venue, scheduled_time, lecturer_name
      ]
    );
    return result.rows[0];
  }

  static async findAll() {
    const result = await pool.query('SELECT * FROM classes ORDER BY class_name');
    return result.rows;
  }

  static async findByCourseCode(courseCode) {
    const result = await pool.query(
      'SELECT * FROM classes WHERE course_code = $1',
      [courseCode]
    );
    return result.rows[0];
  }

  static async findByLecturer(lecturerName) {
    const result = await pool.query(
      'SELECT * FROM classes WHERE lecturer_name = $1 ORDER BY class_name',
      [lecturerName]
    );
    return result.rows;
  }

  static async updateTotalStudents(courseCode, totalStudents) {
    const result = await pool.query(
      'UPDATE classes SET total_registered_students = $1, updated_at = CURRENT_TIMESTAMP WHERE course_code = $2 RETURNING *',
      [totalStudents, courseCode]
    );
    return result.rows[0];
  }
}

module.exports = Class;