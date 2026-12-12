require('dotenv').config({
  path: require('path').resolve(__dirname, '../../../.env')
});

const request = require('supertest');
const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');

const app = require('../../src/app');
const User = require('../../src/models/User');
const Notification = require('../../src/models/Notification');

jest.setTimeout(30000);

let userToken;
let testUser;
let otherUser;
let otherUserToken;

beforeAll(async () => {
  await mongoose.connect(process.env.MONGODB_URI);

  await User.deleteMany({
    email: {
      $in: ['notificationtest@gmail.com', 'notificationother@gmail.com']
    }
  });

  testUser = await User.create({
    name: 'Notification Test User',
    email: 'notificationtest@gmail.com',
    password: 'hashed-test-password'
  });

  otherUser = await User.create({
    name: 'Other Notification User',
    email: 'notificationother@gmail.com',
    password: 'hashed-test-password'
  });

  userToken = jwt.sign(
    { userId: testUser._id, role: testUser.role },
    process.env.JWT_SECRET,
    { expiresIn: '1d' }
  );

  otherUserToken = jwt.sign(
    { userId: otherUser._id, role: otherUser.role },
    process.env.JWT_SECRET,
    { expiresIn: '1d' }
  );
});

afterEach(async () => {
  await Notification.deleteMany({
    user: { $in: [testUser._id, otherUser._id] }
  });
});

afterAll(async () => {
  await Notification.deleteMany({
    user: { $in: [testUser._id, otherUser._id] }
  });

  await User.deleteMany({
    email: {
      $in: ['notificationtest@gmail.com', 'notificationother@gmail.com']
    }
  });

  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
});

const createNotification = (user, overrides = {}) => ({
  user,
  title: 'Booking Confirmed',
  message: 'Your tickets have been booked successfully.',
  type: 'BOOKING_CONFIRMED',
  ...overrides
});

describe('GET /api/notifications', () => {
  it('should return the logged-in user notifications', async () => {
    await Notification.create([
      createNotification(testUser._id),
      createNotification(testUser._id, {
        title: 'Booking Cancelled',
        type: 'BOOKING_CANCELLED'
      }),
      createNotification(otherUser._id)
    ]);

    const response = await request(app)
      .get('/api/notifications')
      .set('Authorization', `Bearer ${userToken}`);

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.notifications).toHaveLength(2);
    expect(response.body.unreadCount).toBe(2);
  });

  it('should return an empty list when no notifications exist', async () => {
    const response = await request(app)
      .get('/api/notifications')
      .set('Authorization', `Bearer ${userToken}`);

    expect(response.status).toBe(200);
    expect(response.body.notifications).toEqual([]);
    expect(response.body.unreadCount).toBe(0);
  });

  it('should reject requests without authentication', async () => {
    const response = await request(app)
      .get('/api/notifications');

    expect(response.status).toBe(401);
  });
});

describe('PATCH /api/notifications/:id/read', () => {
  it('should mark a notification as read', async () => {
    const notification = await Notification.create(
      createNotification(testUser._id)
    );

    const response = await request(app)
      .patch(`/api/notifications/${notification._id}/read`)
      .set('Authorization', `Bearer ${userToken}`);

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.notification.isRead).toBe(true);

    const updatedNotification = await Notification.findById(
      notification._id
    );

    expect(updatedNotification.isRead).toBe(true);
  });

  it('should not allow users to mark another user notification as read', async () => {
    const notification = await Notification.create(
      createNotification(otherUser._id)
    );

    const response = await request(app)
      .patch(`/api/notifications/${notification._id}/read`)
      .set('Authorization', `Bearer ${userToken}`);

    expect(response.status).toBe(404);

    const unchangedNotification = await Notification.findById(
      notification._id
    );

    expect(unchangedNotification.isRead).toBe(false);
  });

  it('should reject an invalid notification ID', async () => {
    const response = await request(app)
      .patch('/api/notifications/invalid-id/read')
      .set('Authorization', `Bearer ${userToken}`);

    expect(response.status).toBe(400);
  });
});

describe('PATCH /api/notifications/read-all', () => {
  it('should mark all logged-in user notifications as read', async () => {
    await Notification.create([
      createNotification(testUser._id),
      createNotification(testUser._id),
      createNotification(otherUser._id)
    ]);

    const response = await request(app)
      .patch('/api/notifications/read-all')
      .set('Authorization', `Bearer ${userToken}`);

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);

    const userNotifications = await Notification.find({
      user: testUser._id
    });

    const otherNotifications = await Notification.find({
      user: otherUser._id
    });

    expect(userNotifications.every((item) => item.isRead)).toBe(true);
    expect(otherNotifications.every((item) => !item.isRead)).toBe(true);
  });

  it('should reject requests without authentication', async () => {
    const response = await request(app)
      .patch('/api/notifications/read-all');

    expect(response.status).toBe(401);
  });
});
