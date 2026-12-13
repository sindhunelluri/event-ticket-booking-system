require('dotenv').config({
  path: require('path').resolve(__dirname, '../../../.env')
});
const request = require('supertest');
const jwt = require('jsonwebtoken');
const app = require('../../src/app');

let validToken;
let expiredToken;

// Generate tokens for authentication tests
beforeAll(() => {
  validToken = jwt.sign(
    {
      userId: 'test-user-id',
      role: 'USER'
    },
    process.env.JWT_SECRET,
    { expiresIn: '1d' }
  );

  expiredToken = jwt.sign(
    {
      userId: 'test-user-id',
      role: 'USER'
    },
    process.env.JWT_SECRET,
    { expiresIn: '-1s' }
  );
});

describe('JWT Authentication Middleware', () => {
  it('should allow access with a valid JWT token', async () => {
    const response = await request(app)
      .get('/api/test/protected')
      .set('Authorization', `Bearer ${validToken}`);

    expect(response.statusCode).toBe(200);
  });

  it('should reject requests without an authorization token', async () => {
    const response = await request(app)
      .get('/api/test/protected');

    expect(response.statusCode).toBe(401);
  });

  it('should reject requests with an invalid token', async () => {
    const response = await request(app)
      .get('/api/test/protected')
      .set('Authorization', 'Bearer invalidtoken123');

    expect(response.statusCode).toBe(401);
  });

  it('should reject requests with an expired token', async () => {
    const response = await request(app)
      .get('/api/test/protected')
      .set('Authorization', `Bearer ${expiredToken}`);

    expect(response.statusCode).toBe(401);
  });
});
