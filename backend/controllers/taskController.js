const TaskModel = require('../models/taskModel');

const TaskController = {
  create: async (req, res) => {
    try {
      const { title, description, status } = req.body;
      const userId = req.user.id;

      // Validation
      const errors = {};
      if (!title || title.trim() === '') {
        errors.title = 'Title is required';
      }
      if (!description || description.trim().length < 20) {
        errors.description = 'Description must contain at least 20 characters';
      }

      if (Object.keys(errors).length > 0) {
        return res.status(400).json({ errors });
      }

      const allowedStatuses = ['Pending', 'In Progress', 'Completed'];
      const finalStatus = allowedStatuses.includes(status) ? status : 'Pending';

      const task = await TaskModel.create(userId, title, description, finalStatus);
      return res.status(201).json({
        message: 'Task created successfully',
        task
      });
    } catch (error) {
      console.error('Create task error:', error);
      return res.status(500).json({ message: 'Internal server error creating task.' });
    }
  },

  getAll: async (req, res) => {
    try {
      const userId = req.user.id;
      const { status, search, sortBy, page = 1, limit = 6 } = req.query;

      const offset = (Number(page) - 1) * Number(limit);

      const { tasks, total } = await TaskModel.findAll(userId, {
        status,
        search,
        sortBy,
        limit,
        offset
      });

      return res.status(200).json({
        tasks,
        total,
        page: Number(page),
        limit: Number(limit),
        totalPages: Math.ceil(total / limit)
      });
    } catch (error) {
      console.error('Get tasks error:', error);
      return res.status(500).json({ message: 'Internal server error fetching tasks.' });
    }
  },

  updateStatus: async (req, res) => {
    try {
      const { id } = req.params;
      const { status } = req.body;
      const userId = req.user.id;

      const allowedStatuses = ['Pending', 'In Progress', 'Completed'];
      if (!status || !allowedStatuses.includes(status)) {
        return res.status(400).json({ message: 'Status must be one of: Pending, In Progress, Completed' });
      }

      // Check if task exists and belongs to user
      const task = await TaskModel.findById(id, userId);
      if (!task) {
        return res.status(404).json({ message: 'Task not found or unauthorized' });
      }

      const success = await TaskModel.updateStatus(id, userId, status);
      if (success) {
        return res.status(200).json({
          message: 'Task status updated successfully',
          task: { ...task, status }
        });
      } else {
        return res.status(400).json({ message: 'Failed to update task status' });
      }
    } catch (error) {
      console.error('Update status error:', error);
      return res.status(500).json({ message: 'Internal server error updating task status.' });
    }
  },

  delete: async (req, res) => {
    try {
      const { id } = req.params;
      const userId = req.user.id;

      // Check if task exists and belongs to user
      const task = await TaskModel.findById(id, userId);
      if (!task) {
        return res.status(404).json({ message: 'Task not found or unauthorized' });
      }

      const success = await TaskModel.delete(id, userId);
      if (success) {
        return res.status(200).json({ message: 'Task deleted successfully' });
      } else {
        return res.status(400).json({ message: 'Failed to delete task' });
      }
    } catch (error) {
      console.error('Delete task error:', error);
      return res.status(500).json({ message: 'Internal server error deleting task.' });
    }
  },

  getStats: async (req, res) => {
    try {
      const userId = req.user.id;
      const stats = await TaskModel.getStats(userId);
      return res.status(200).json(stats);
    } catch (error) {
      console.error('Get stats error:', error);
      return res.status(500).json({ message: 'Internal server error retrieving statistics.' });
    }
  }
};

module.exports = TaskController;
