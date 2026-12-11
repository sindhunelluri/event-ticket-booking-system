
require('dotenv').config();

const request = require('supertest');
const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');
const app = require('../../src/app');
const User = require('../../src/models/User');

jest.setTimeout(15000);

let validToken;
let expiredToken;

// Connect to MongoDB and create a test user
beforeAll(async () => {
  await mongoose.connect(process.env.MONGODB_URI);

  const user = await User.create({
    name: 'Middleware Test',
    email: 'middlewaretest@gmail.com',
    password: 'hashedpassword',
    role: 'USER'
  });

  // Generate a valid JWT token
  validToken = jwt.sign(
    {
      userId: user._id,
      role: user.role
    },
    process.env.JWT_SECRET,
    { expiresIn: '1d' }
  );

  // Generate an expired JWT token
  expiredToken = jwt.sign(
    {
      userId: user._id,
      role: user.role
    },
    process.env.JWT_SECRET,
    { expiresIn: '-1s' }
  );
});

// Clean up the test user
afterAll(async () => {
  await User.deleteOne({
    email: 'middlewaretest@gmail.com'
  });

  await mongoose.disconnect();
});

describe('JWT Authentication Middleware', () => {

  // Test 1: Allow access with a valid token
  it('should allow access with a valid JWT token', async () => {
    const response = await request(app)
      .get('/api/test/protected')
      .set('Authorization', `Bearer ${validToken}`);

    expect(response.statusCode).not.toBe(401);
  });

  // Test 2: Reject requests without a token
  it('should reject requests without an authorization token', async () => {
    const response = await request(app)
      .get('/api/test/protected');

    expect(response.statusCode).toBe(401);
  });

  // Test 3: Reject invalid tokens
  it('should reject requests with an invalid token', async () => {
    const response = await request(app)
      .get('/api/test/protected')
      .set('Authorization', 'Bearer invalidtoken123');

    expect(response.statusCode).toBe(401);
  });

  // Test 4: Reject expired tokens
  it('should reject requests with an expired token', async () => {
    const response = await request(app)
      .get('/api/test/protected')
      .set('Authorization', `Bearer ${expiredToken}`);

    expect(response.statusCode).toBe(401);
  });

});
