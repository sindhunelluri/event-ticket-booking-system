require('dotenv').config({
  path: require('path').resolve(__dirname, '../../../.env')
});

const request = require('supertest');
const mongoose = require('mongoose');
const app = require('../../src/app');
const User = require('../../src/models/User');

jest.setTimeout(15000);

// Connect to MongoDB before running tests
beforeAll(async () => {
  await mongoose.connect(process.env.MONGODB_URI);
});

// Clean up only test users after each test
afterEach(async () => {
  await User.deleteMany({
    email: {
      $in: [
        'sindhu@gmail.com',
        'nelluri@gmail.com',
        'sindhuname@gmail.com',
        'sindhupassword@gmail.com',
        'passwordtest@gmail.com'
      ]
    }
  });
});

// Disconnect from MongoDB after all tests
afterAll(async () => {
  await mongoose.disconnect();
});

describe('POST /api/auth/register', () => {

  // Test 1: Valid registration
  it('should return 201 when registering with valid details', async () => {
    const response = await request(app)
      .post('/api/auth/register')
      .send({
        name: 'Sindhu',
        email: 'sindhu@gmail.com',
        password: 'StrongPass123!'
      });

    expect(response.statusCode).toBe(201);
    expect(response.body.success).toBe(true);
    expect(response.body.user.email).toBe('sindhu@gmail.com');
    expect(response.body.user.password).toBeUndefined();
  });

  // Test 2: Duplicate email
  it('should reject registration with an existing email', async () => {
    const userData = {
      name: 'Sindhu',
      email: 'nelluri@gmail.com',
      password: 'StrongPass123!'
    };

    await request(app)
      .post('/api/auth/register')
      .send(userData);

    const response = await request(app)
      .post('/api/auth/register')
      .send(userData);

    expect(response.statusCode).toBe(409);
    expect(response.body.success).toBe(false);
    expect(response.body.message).toBe('Email already registered');
  });

  // Test 3: Missing name
  it('should reject registration when name is missing', async () => {
    const response = await request(app)
      .post('/api/auth/register')
      .send({
        email: 'sindhuname@gmail.com',
        password: 'StrongPass123!'
      });

    expect(response.statusCode).toBe(400);
    expect(response.body.success).toBe(false);
  });

  // Test 4: Missing email
  it('should reject registration when email is missing', async () => {
    const response = await request(app)
      .post('/api/auth/register')
      .send({
        name: 'Sindhu',
        password: 'StrongPass123!'
      });

    expect(response.statusCode).toBe(400);
    expect(response.body.success).toBe(false);
  });

  // Test 5: Missing password
  it('should reject registration when password is missing', async () => {
    const response = await request(app)
      .post('/api/auth/register')
      .send({
        name: 'Sindhu',
        email: 'sindhupassword@gmail.com'
      });

    expect(response.statusCode).toBe(400);
    expect(response.body.success).toBe(false);
  });

  // Test 6: Password should be stored as a hashed value, not plain text
  it('should store password as a hashed value', async () => {
    const response = await request(app)
      .post('/api/auth/register')
      .send({
        name: 'Password Test',
        email: 'passwordtest@gmail.com',
        password: 'StrongPass123!'
      });

    expect(response.statusCode).toBe(201);

    const savedUser = await User.findOne({
      email: 'passwordtest@gmail.com'
    });

    expect(savedUser).not.toBeNull();
    expect(savedUser.password).not.toBe('StrongPass123!');
    expect(savedUser.password).toMatch(/^\$2[aby]\$/);
  });

});


describe('POST /api/auth/login', () => {

  // Test 7: Successful login
  it('should return 200 and a JWT token with valid credentials', async () => {
    await request(app)
      .post('/api/auth/register')
      .send({
        name: 'Sindhu',
        email: 'sindhu@gmail.com',
        password: 'StrongPass123!'
      });

    const response = await request(app)
      .post('/api/auth/login')
      .send({
        email: 'sindhu@gmail.com',
        password: 'StrongPass123!'
      });

    expect(response.statusCode).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.token).toBeDefined();
  });

  // Test 8: Incorrect password
  it('should reject login with an incorrect password', async () => {
    await request(app)
      .post('/api/auth/register')
      .send({
        name: 'Sindhu',
        email: 'nelluri@gmail.com',
        password: 'StrongPass123!'
      });

    const response = await request(app)
      .post('/api/auth/login')
      .send({
        email: 'nelluri@gmail.com',
        password: 'WrongPass123!'
      });

    expect(response.statusCode).toBe(401);
    expect(response.body.success).toBe(false);
  });

  // Test 9: Unregistered email
  it('should reject login with an unregistered email', async () => {
    const response = await request(app)
      .post('/api/auth/login')
      .send({
        email: 'unknown@gmail.com',
        password: 'StrongPass123!'
      });

    expect(response.statusCode).toBe(401);
    expect(response.body.success).toBe(false);
  });

  // Test 10: Missing email
  it('should reject login when email is missing', async () => {
    const response = await request(app)
      .post('/api/auth/login')
      .send({
        password: 'StrongPass123!'
      });

    expect(response.statusCode).toBe(400);
    expect(response.body.success).toBe(false);
  });

  // Test 11: Missing password
  it('should reject login when password is missing', async () => {
    const response = await request(app)
      .post('/api/auth/login')
      .send({
        email: 'sindhu@gmail.com'
      });

    expect(response.statusCode).toBe(400);
    expect(response.body.success).toBe(false);
  });

});
