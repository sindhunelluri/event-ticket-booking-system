require('dotenv').config({
  path: require('path').resolve(__dirname, '../../../.env')
});

jest.setTimeout(30000);

const request = require('supertest');
const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');

const app = require('../../src/app');
const User = require('../../src/models/User');

let userToken;
let testUser;

beforeAll(async () => {
  await mongoose.connect(process.env.MONGODB_URI);

  await User.deleteMany({
    email: { $in: ['profiletest@gmail.com', 'profileother@gmail.com','updatedprofile@gmail.com'] }
  });

  testUser = await User.create({
    name: 'Profile Test User',
    email: 'profiletest@gmail.com',
    password: 'hashed-test-password'
  });

  userToken = jwt.sign(
    { userId: testUser._id, role: testUser.role },
    process.env.JWT_SECRET,
    { expiresIn: '1d' }
  );
});

afterAll(async () => {
  await User.deleteMany({
    email: { $in: ['profiletest@gmail.com', 'profileother@gmail.com', 'updatedprofile@gmail.com'] }
  });

  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
});

describe('GET /api/users/me', () => {
  it('should return the logged-in user profile without password', async () => {
    const response = await request(app)
      .get('/api/users/me')
      .set('Authorization', `Bearer ${userToken}`);

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.user.name).toBe('Profile Test User');
    expect(response.body.user.email).toBe('profiletest@gmail.com');
    expect(response.body.user.password).toBeUndefined();
  });

  it('should reject requests without authentication', async () => {
    const response = await request(app)
      .get('/api/users/me');

    expect(response.status).toBe(401);
  });
});

describe('PUT /api/users/me', () => {
  it('should update the logged-in user name and email', async () => {
    const response = await request(app)
      .put('/api/users/me')
      .set('Authorization', `Bearer ${userToken}`)
      .send({
        name: 'Updated Profile User',
        email: 'updatedprofile@gmail.com'
      });

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.user.name).toBe('Updated Profile User');
    expect(response.body.user.email).toBe('updatedprofile@gmail.com');
    expect(response.body.user.password).toBeUndefined();
  });

  it('should reject an invalid email', async () => {
    const response = await request(app)
      .put('/api/users/me')
      .set('Authorization', `Bearer ${userToken}`)
      .send({
        name: 'Updated User',
        email: 'invalid-email'
      });

    expect(response.status).toBe(400);
  });

  it('should reject an empty name', async () => {
    const response = await request(app)
      .put('/api/users/me')
      .set('Authorization', `Bearer ${userToken}`)
      .send({
        name: '',
        email: 'profiletest@gmail.com'
      });

    expect(response.status).toBe(400);
  });

  it('should reject an email already used by another user', async () => {
    await User.create({
      name: 'Another User',
      email: 'profileother@gmail.com',
      password: 'hashed-test-password'
    });

    const response = await request(app)
      .put('/api/users/me')
      .set('Authorization', `Bearer ${userToken}`)
      .send({
        name: 'Profile Test User',
        email: 'profileother@gmail.com'
      });

    expect(response.status).toBe(409);
  });

  it('should reject requests without authentication', async () => {
    const response = await request(app)
      .put('/api/users/me')
      .send({
        name: 'Updated User',
        email: 'updated@gmail.com'
      });

    expect(response.status).toBe(401);
  });
});

describe('PUT /api/users/me/password', () => {
  it('should reject requests without authentication', async () => {
    const response = await request(app)
      .put('/api/users/me/password')
      .send({
        currentPassword: 'old-password',
        newPassword: 'new-password123'
      });

    expect(response.status).toBe(401);
  });

  it('should change password with the correct current password', async () => {
    const hashedPassword = await require('bcryptjs').hash(
      'old-password123',
      10
    );

    await User.findByIdAndUpdate(testUser._id, {
      password: hashedPassword
    });

    const response = await request(app)
      .put('/api/users/me/password')
      .set('Authorization', `Bearer ${userToken}`)
      .send({
        currentPassword: 'old-password123',
        newPassword: 'new-password123'
      });

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);

    const updatedUser = await User.findById(testUser._id);

    expect(
      await require('bcryptjs').compare(
        'new-password123',
        updatedUser.password
      )
    ).toBe(true);
  });

  it('should reject an incorrect current password', async () => {
    const response = await request(app)
      .put('/api/users/me/password')
      .set('Authorization', `Bearer ${userToken}`)
      .send({
        currentPassword: 'wrong-password',
        newPassword: 'new-password123'
      });

    expect(response.status).toBe(400);
  });

  it('should reject a new password shorter than 8 characters', async () => {
    const response = await request(app)
      .put('/api/users/me/password')
      .set('Authorization', `Bearer ${userToken}`)
      .send({
        currentPassword: 'old-password123',
        newPassword: 'short'
      });

    expect(response.status).toBe(400);
  });

});
