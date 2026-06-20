const request = require('supertest');
const jwt = require('jsonwebtoken');
const app = require('../server');
const db = require('../config/db');

// Mock the database pool
jest.mock('../config/db', () => ({
  query: jest.fn()
}));

const JWT_SECRET = process.env.JWT_SECRET || 'super_secret_jwt_key_12345_task_manager';
const generateTestToken = () => {
  return jwt.sign({ id: 1, username: 'testuser', email: 'test@example.com' }, JWT_SECRET, { expiresIn: '1h' });
};

describe('Task Controller & APIs', () => {
  let token;

  beforeAll(() => {
    token = `Bearer ${generateTestToken()}`;
  });

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('POST /api/tasks', () => {
    it('should create a task successfully', async () => {
      db.query.mockResolvedValueOnce([{ insertId: 10 }]);

      const res = await request(app)
        .post('/api/tasks')
        .set('Authorization', token)
        .send({
          title: 'Implement Unit Testing',
          description: 'Write comprehensive backend API unit tests using Jest and Supertest.',
          status: 'In Progress'
        });

      expect(res.statusCode).toBe(201);
      expect(res.body.message).toContain('successfully');
      expect(res.body.task).toHaveProperty('id', 10);
      expect(res.body.task.title).toBe('Implement Unit Testing');
      expect(res.body.task.status).toBe('In Progress');
    });

    it('should fail creation if title is empty', async () => {
      const res = await request(app)
        .post('/api/tasks')
        .set('Authorization', token)
        .send({
          title: '',
          description: 'Short description that needs to be longer than twenty characters'
        });

      expect(res.statusCode).toBe(400);
      expect(res.body.errors).toHaveProperty('title');
    });

    it('should fail creation if description is less than 20 characters', async () => {
      const res = await request(app)
        .post('/api/tasks')
        .set('Authorization', token)
        .send({
          title: 'A Valid Title',
          description: 'Too short'
        });

      expect(res.statusCode).toBe(400);
      expect(res.body.errors).toHaveProperty('description');
    });
  });

  describe('GET /api/tasks', () => {
    it('should return paginated tasks list', async () => {
      // Mock db.query for find all query
      db.query.mockResolvedValueOnce([[
        { id: 1, title: 'Task 1', description: 'Description of task 1', status: 'Pending', created_at: new Date() },
        { id: 2, title: 'Task 2', description: 'Description of task 2', status: 'Completed', created_at: new Date() }
      ]]);
      // Mock db.query for count query
      db.query.mockResolvedValueOnce([[{ total: 2 }]]);

      const res = await request(app)
        .get('/api/tasks?page=1&limit=5')
        .set('Authorization', token);

      expect(res.statusCode).toBe(200);
      expect(res.body.tasks).toHaveLength(2);
      expect(res.body.total).toBe(2);
      expect(res.body.totalPages).toBe(1);
    });
  });

  describe('PUT /api/tasks/:id', () => {
    it('should update task status successfully', async () => {
      // Mock findById query
      db.query.mockResolvedValueOnce([[{ id: 5, user_id: 1, title: 'Task 5', status: 'Pending' }]]);
      // Mock updateStatus query
      db.query.mockResolvedValueOnce([{ affectedRows: 1 }]);

      const res = await request(app)
        .put('/api/tasks/5')
        .set('Authorization', token)
        .send({ status: 'Completed' });

      expect(res.statusCode).toBe(200);
      expect(res.body.message).toContain('updated');
      expect(res.body.task.status).toBe('Completed');
    });

    it('should fail update with invalid status value', async () => {
      const res = await request(app)
        .put('/api/tasks/5')
        .set('Authorization', token)
        .send({ status: 'NotAllowedStatus' });

      expect(res.statusCode).toBe(400);
      expect(res.body.message).toContain('Status must be');
    });
  });

  describe('DELETE /api/tasks/:id', () => {
    it('should delete task successfully', async () => {
      // Mock findById query
      db.query.mockResolvedValueOnce([[{ id: 5, user_id: 1 }]]);
      // Mock delete query
      db.query.mockResolvedValueOnce([{ affectedRows: 1 }]);

      const res = await request(app)
        .delete('/api/tasks/5')
        .set('Authorization', token);

      expect(res.statusCode).toBe(200);
      expect(res.body.message).toContain('deleted');
    });
  });

  describe('GET /api/tasks/stats', () => {
    it('should calculate and return statistics', async () => {
      db.query.mockResolvedValueOnce([[
        { status: 'Pending', count: 2 },
        { status: 'Completed', count: 5 }
      ]]);

      const res = await request(app)
        .get('/api/tasks/stats')
        .set('Authorization', token);

      expect(res.statusCode).toBe(200);
      expect(res.body.total).toBe(7);
      expect(res.body.pending).toBe(2);
      expect(res.body.completed).toBe(5);
      expect(res.body.inProgress).toBe(0);
    });
  });
});
