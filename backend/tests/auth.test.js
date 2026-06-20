const request = require('supertest');
const app = require('../server');
const db = require('../config/db');

// Mock the database pool
jest.mock('../config/db', () => ({
  query: jest.fn()
}));

describe('Auth Controller & APIs', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('POST /api/auth/register', () => {
    it('should register a new user successfully and return a token', async () => {
      // Mock db.query for findByEmail to return empty (user doesn't exist)
      db.query.mockResolvedValueOnce([[]]);
      // Mock db.query for create to return insertId
      db.query.mockResolvedValueOnce([{ insertId: 1 }]);

      const res = await request(app)
        .post('/api/auth/register')
        .send({
          username: 'testuser',
          email: 'test@example.com',
          password: 'password123'
        });

      expect(res.statusCode).toBe(201);
      expect(res.body).toHaveProperty('token');
      expect(res.body.user).toHaveProperty('id', 1);
      expect(res.body.user.username).toBe('testuser');
      expect(res.body.user.email).toBe('test@example.com');
    });

    it('should fail registration if fields are missing', async () => {
      const res = await request(app)
        .post('/api/auth/register')
        .send({
          email: 'test@example.com'
        });

      expect(res.statusCode).toBe(400);
      expect(res.body.message).toContain('required');
    });

    it('should fail if user already exists', async () => {
      // Mock db.query for findByEmail to return a user
      db.query.mockResolvedValueOnce([[{ id: 1, email: 'test@example.com' }]]);

      const res = await request(app)
        .post('/api/auth/register')
        .send({
          username: 'testuser',
          email: 'test@example.com',
          password: 'password123'
        });

      expect(res.statusCode).toBe(400);
      expect(res.body.message).toContain('already exists');
    });
  });

  describe('POST /api/auth/login', () => {
    it('should login successfully with correct credentials', async () => {
      const bcrypt = require('bcryptjs');
      const hashedPassword = await bcrypt.hash('password123', 10);

      // Mock findByEmail
      db.query.mockResolvedValueOnce([[{
        id: 1,
        username: 'testuser',
        email: 'test@example.com',
        password: hashedPassword
      }]]);

      const res = await request(app)
        .post('/api/auth/login')
        .send({
          email: 'test@example.com',
          password: 'password123'
        });

      expect(res.statusCode).toBe(200);
      expect(res.body).toHaveProperty('token');
      expect(res.body.user.email).toBe('test@example.com');
    });

    it('should fail login with invalid credentials', async () => {
      // Mock findByEmail to return empty (user not found)
      db.query.mockResolvedValueOnce([[]]);

      const res = await request(app)
        .post('/api/auth/login')
        .send({
          email: 'wrong@example.com',
          password: 'password123'
        });

      expect(res.statusCode).toBe(401);
      expect(res.body.message).toContain('Invalid');
    });
  });
});
