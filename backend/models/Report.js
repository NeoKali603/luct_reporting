const pool = require('../config/db');

class Report {
  static async create(reportData) {
    const {
      faculty_name,
      class_name,
      week_of_reporting,
      date_of_lecture,
      course_name,
      course_code,
      lecturer_name,
      actual_students_present,
      total_registered_students,
      venue,
      scheduled_lecture_time,
      topic_taught,
      learning_outcomes,
      lecturers_recommendations,
      created_by
    } = reportData;

    const result = await pool.query(
      `INSERT INTO reports (
        faculty_name, class_name, week_of_reporting, date_of_lecture,
        course_name, course_code, lecturer_name, actual_students_present,
        total_registered_students, venue, scheduled_lecture_time,
        topic_taught, learning_outcomes, lecturers_recommendations, created_by
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15)
      RETURNING *`,
      [
        faculty_name, class_name, week_of_reporting, date_of_lecture,
        course_name, course_code, lecturer_name, actual_students_present,
        total_registered_students, venue, scheduled_lecture_time,
        topic_taught, learning_outcomes, lecturers_recommendations, created_by
      ]
    );
    return result.rows[0];
  }

  static async findAll() {
    const result = await pool.query(`
      SELECT r.*, u.username as created_by_username 
      FROM reports r 
      LEFT JOIN users u ON r.created_by = u.id 
      ORDER BY r.created_at DESC
    `);
    return result.rows;
  }

  static async findByLecturer(lecturerName) {
    const result = await pool.query(
      'SELECT * FROM reports WHERE lecturer_name = $1 ORDER BY date_of_lecture DESC',
      [lecturerName]
    );
    return result.rows;
  }

  static async findById(id) {
    const result = await pool.query('SELECT * FROM reports WHERE id = $1', [id]);
    return result.rows[0];
  }

  static async update(id, reportData) {
    const {
      faculty_name,
      class_name,
      week_of_reporting,
      date_of_lecture,
      course_name,
      course_code,
      lecturer_name,
      actual_students_present,
      total_registered_students,
      venue,
      scheduled_lecture_time,
      topic_taught,
      learning_outcomes,
      lecturers_recommendations
    } = reportData;

    const result = await pool.query(
      `UPDATE reports SET 
        faculty_name = $1, class_name = $2, week_of_reporting = $3, date_of_lecture = $4,
        course_name = $5, course_code = $6, lecturer_name = $7, actual_students_present = $8,
        total_registered_students = $9, venue = $10, scheduled_lecture_time = $11,
        topic_taught = $12, learning_outcomes = $13, lecturers_recommendations = $14,
        updated_at = CURRENT_TIMESTAMP
      WHERE id = $15 RETURNING *`,
      [
        faculty_name, class_name, week_of_reporting, date_of_lecture,
        course_name, course_code, lecturer_name, actual_students_present,
        total_registered_students, venue, scheduled_lecture_time,
        topic_taught, learning_outcomes, lecturers_recommendations, id
      ]
    );
    return result.rows[0];
  }

  static async delete(id) {
    const result = await pool.query('DELETE FROM reports WHERE id = $1 RETURNING *', [id]);
    return result.rows[0];
  }
}

module.exports = Report;