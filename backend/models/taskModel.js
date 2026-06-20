const db = require('../config/db');

const TaskModel = {
  create: async (userId, title, description, status) => {
    const [result] = await db.query(
      'INSERT INTO tasks (user_id, title, description, status) VALUES (?, ?, ?, ?)',
      [userId, title, description, status || 'Pending']
    );
    return { id: result.insertId, userId, title, description, status: status || 'Pending' };
  },

  findAll: async (userId, { status, search, sortBy, limit, offset }) => {
    let query = 'SELECT * FROM tasks WHERE user_id = ?';
    let countQuery = 'SELECT COUNT(*) as total FROM tasks WHERE user_id = ?';
    const params = [userId];
    const countParams = [userId];

    if (status && status !== 'All') {
      query += ' AND status = ?';
      countQuery += ' AND status = ?';
      params.push(status);
      countParams.push(status);
    }

    if (search) {
      query += ' AND title LIKE ?';
      countQuery += ' AND title LIKE ?';
      params.push(`%${search}%`);
      countParams.push(`%${search}%`);
    }

    if (sortBy === 'oldest') {
      query += ' ORDER BY created_at ASC';
    } else {
      query += ' ORDER BY created_at DESC'; // default newest first
    }

    query += ' LIMIT ? OFFSET ?';
    params.push(Number(limit), Number(offset));

    const [rows] = await db.query(query, params);
    const [countRows] = await db.query(countQuery, countParams);

    return {
      tasks: rows,
      total: countRows[0].total
    };
  },

  findById: async (id, userId) => {
    const [rows] = await db.query('SELECT * FROM tasks WHERE id = ? AND user_id = ?', [id, userId]);
    return rows[0];
  },

  updateStatus: async (id, userId, status) => {
    const [result] = await db.query(
      'UPDATE tasks SET status = ? WHERE id = ? AND user_id = ?',
      [status, id, userId]
    );
    return result.affectedRows > 0;
  },

  delete: async (id, userId) => {
    const [result] = await db.query('DELETE FROM tasks WHERE id = ? AND user_id = ?', [id, userId]);
    return result.affectedRows > 0;
  },

  getStats: async (userId) => {
    const [rows] = await db.query(
      'SELECT status, COUNT(*) as count FROM tasks WHERE user_id = ? GROUP BY status',
      [userId]
    );

    // Default stats map
    const stats = {
      total: 0,
      pending: 0,
      inProgress: 0,
      completed: 0
    };

    rows.forEach(row => {
      const count = Number(row.count);
      stats.total += count;
      if (row.status === 'Pending') stats.pending = count;
      else if (row.status === 'In Progress') stats.inProgress = count;
      else if (row.status === 'Completed') stats.completed = count;
    });

    return stats;
  }
};

module.exports = TaskModel;
