const User = require('../models/User');

const userController = {
  async getAllUsers(req, res) {
    try {
      // In a real application, you'd have a proper method for this
      const result = await require('../config/db').query(
        'SELECT id, username, email, role, faculty_name, created_at FROM users ORDER BY username'
      );
      res.json({ users: result.rows });
    } catch (error) {
      console.error('Get users error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  },

  async getUserById(req, res) {
    try {
      const { id } = req.params;
      const user = await User.findById(id);
      
      if (!user) {
        return res.status(404).json({ error: 'User not found' });
      }

      res.json({ user });
    } catch (error) {
      console.error('Get user error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  },

  async updateUser(req, res) {
    try {
      const { id } = req.params;
      const { role, faculty_name } = req.body;

      const result = await require('../config/db').query(
        'UPDATE users SET role = $1, faculty_name = $2, updated_at = CURRENT_TIMESTAMP WHERE id = $3 RETURNING id, username, email, role, faculty_name',
        [role, faculty_name, id]
      );

      if (result.rows.length === 0) {
        return res.status(404).json({ error: 'User not found' });
      }

      res.json({ message: 'User updated successfully', user: result.rows[0] });
    } catch (error) {
      console.error('Update user error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }
};

module.exports = userController;