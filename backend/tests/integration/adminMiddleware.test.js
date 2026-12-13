require('dotenv').config({
  path: require('path').resolve(__dirname, '../../../.env')
});
const express = require('express');
const request = require('supertest');
const jwt = require('jsonwebtoken');

const authMiddleware = require('../../src/middleware/authMiddleware');
const adminMiddleware = require('../../src/middleware/adminMiddleware');

const app = express();

app.get(
  '/api/test/admin',
  authMiddleware,
  adminMiddleware,
  (req, res) => {
    res.status(200).json({
      success: true,
      message: 'Admin access granted'
    });
  }
);

let adminToken;
let userToken;

beforeAll(() => {
  adminToken = jwt.sign(
    { userId: 'admin123', role: 'ADMIN' },
    process.env.JWT_SECRET,
    { expiresIn: '1d' }
  );

  userToken = jwt.sign(
    { userId: 'user123', role: 'USER' },
    process.env.JWT_SECRET,
    { expiresIn: '1d' }
  );
});

describe('Admin Authorization Middleware', () => {
  it('should allow access to administrators', async () => {
    const response = await request(app)
      .get('/api/test/admin')
      .set('Authorization', `Bearer ${adminToken}`);

    expect(response.statusCode).toBe(200);
  });

  it('should reject normal users', async () => {
    const response = await request(app)
      .get('/api/test/admin')
      .set('Authorization', `Bearer ${userToken}`);

    expect(response.statusCode).toBe(403);
  });

  it('should reject requests without a token', async () => {
    const response = await request(app)
      .get('/api/test/admin');

    expect(response.statusCode).toBe(401);
  });
});