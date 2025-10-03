const Report = require('../models/Report');
const Class = require('../models/Class');

const reportController = {
  async createReport(req, res) {
    try {
      const reportData = {
        ...req.body,
        created_by: req.user.userId
      };

      const report = await Report.create(reportData);
      res.status(201).json({ message: 'Report created successfully', report });
    } catch (error) {
      console.error('Create report error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  },

  async getAllReports(req, res) {
    try {
      const reports = await Report.findAll();
      res.json({ reports });
    } catch (error) {
      console.error('Get reports error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  },

  async getReportsByLecturer(req, res) {
    try {
      const { lecturerName } = req.params;
      const reports = await Report.findByLecturer(lecturerName);
      res.json({ reports });
    } catch (error) {
      console.error('Get lecturer reports error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  },

  async getReportById(req, res) {
    try {
      const { id } = req.params;
      const report = await Report.findById(id);
      
      if (!report) {
        return res.status(404).json({ error: 'Report not found' });
      }

      res.json({ report });
    } catch (error) {
      console.error('Get report error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  },

  async updateReport(req, res) {
    try {
      const { id } = req.params;
      const report = await Report.update(id, req.body);
      
      if (!report) {
        return res.status(404).json({ error: 'Report not found' });
      }

      res.json({ message: 'Report updated successfully', report });
    } catch (error) {
      console.error('Update report error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  },

  async deleteReport(req, res) {
    try {
      const { id } = req.params;
      const report = await Report.delete(id);
      
      if (!report) {
        return res.status(404).json({ error: 'Report not found' });
      }

      res.json({ message: 'Report deleted successfully' });
    } catch (error) {
      console.error('Delete report error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  },

  async getClassInfo(req, res) {
    try {
      const { courseCode } = req.params;
      const classInfo = await Class.findByCourseCode(courseCode);
      
      if (!classInfo) {
        return res.status(404).json({ error: 'Class not found' });
      }

      res.json({ class: classInfo });
    } catch (error) {
      console.error('Get class info error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }
};

module.exports = reportController;