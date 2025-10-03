const Class = require('../models/Class');

const classController = {
  async createClass(req, res) {
    try {
      const classData = req.body;
      const newClass = await Class.create(classData);
      res.status(201).json({ message: 'Class created successfully', class: newClass });
    } catch (error) {
      console.error('Create class error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  },

  async getAllClasses(req, res) {
    try {
      const classes = await Class.findAll();
      res.json({ classes });
    } catch (error) {
      console.error('Get classes error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  },

  async getClassesByLecturer(req, res) {
    try {
      const { lecturerName } = req.params;
      const classes = await Class.findByLecturer(lecturerName);
      res.json({ classes });
    } catch (error) {
      console.error('Get lecturer classes error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  },

  async updateTotalStudents(req, res) {
    try {
      const { courseCode } = req.params;
      const { totalStudents } = req.body;

      const updatedClass = await Class.updateTotalStudents(courseCode, totalStudents);
      
      if (!updatedClass) {
        return res.status(404).json({ error: 'Class not found' });
      }

      res.json({ message: 'Total students updated successfully', class: updatedClass });
    } catch (error) {
      console.error('Update total students error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }
};

module.exports = classController;