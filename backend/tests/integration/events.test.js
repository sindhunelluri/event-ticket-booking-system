
require('dotenv').config();

const request = require('supertest');
const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');
const app = require('../../src/app');
const User = require('../../src/models/User');

jest.setTimeout(15000);

let adminToken;
let userToken;

const eventData = {
  eventCode: 'TEST-ADMIN-001',
  name: 'Tech Conference 2027',
  venue: 'Hyderabad Convention Centre',
  category: 'Technology',
  date: new Date(Date.now() + 86400000).toISOString(),
  ticketPrice: 500,
  seatsAvailable: 100
};

beforeAll(async () => {
  await mongoose.connect(process.env.MONGODB_URI);

  await User.deleteMany({
    email: {
      $in: ['eventadmin@gmail.com', 'eventuser@gmail.com']
    }
  });

  const admin = await User.create({
    name: 'Event Admin',
    email: 'eventadmin@gmail.com',
    password: 'hashedpassword',
    role: 'ADMIN'
  });

  const user = await User.create({
    name: 'Event User',
    email: 'eventuser@gmail.com',
    password: 'hashedpassword',
    role: 'USER'
  });

  adminToken = jwt.sign(
    { userId: admin._id, role: admin.role },
    process.env.JWT_SECRET,
    { expiresIn: '1d' }
  );

  userToken = jwt.sign(
    { userId: user._id, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: '1d' }
  );
});

afterEach(async () => {
  await mongoose.connection.collection('events').deleteMany({
    eventCode: /^TEST-ADMIN-/
  });
});

afterAll(async () => {
  await User.deleteMany({
    email: {
      $in: ['eventadmin@gmail.com', 'eventuser@gmail.com']
    }
  });

  await mongoose.disconnect();
});

describe('POST /api/events', () => {
  it('should allow an admin to create an event', async () => {
    const response = await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${adminToken}`)
      .send(eventData);

    expect(response.statusCode).toBe(201);
    expect(response.body.success).toBe(true);
    expect(response.body.event.name).toBe(eventData.name);
    expect(response.body.event.eventCode).toBe(eventData.eventCode);
  });

  it('should reject normal users from creating events', async () => {
    const response = await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${userToken}`)
      .send(eventData);

    expect(response.statusCode).toBe(403);
  });

  it('should reject requests without authentication', async () => {
    const response = await request(app)
      .post('/api/events')
      .send(eventData);

    expect(response.statusCode).toBe(401);
  });

  it('should reject events with missing required fields', async () => {
    const response = await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        name: 'Incomplete Event'
      });

    expect(response.statusCode).toBe(400);
  });

  it('should reject duplicate event codes', async () => {
    await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${adminToken}`)
      .send(eventData);

    const response = await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${adminToken}`)
      .send(eventData);

    expect(response.statusCode).toBe(409);
  });
});


describe('GET /api/events', () => {
  it('should return only upcoming events', async () => {
    const upcomingEvent = {
      ...eventData,
      eventCode: 'TEST-ADMIN-UPCOMING',
      name: 'Upcoming Technology Summit',
      date: new Date(Date.now() + 86400000).toISOString()
    };

    const pastEvent = {
      ...eventData,
      eventCode: 'TEST-ADMIN-PAST',
      name: 'Past Technology Summit',
      date: new Date(Date.now() - 86400000).toISOString()
    };

    await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${adminToken}`)
      .send(upcomingEvent);

    await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${adminToken}`)
      .send(pastEvent);

    const response = await request(app)
      .get('/api/events');

    expect(response.statusCode).toBe(200);
    expect(response.body.success).toBe(true);

    const eventCodes = response.body.events.map(
      (event) => event.eventCode
    );

    expect(eventCodes).toContain('TEST-ADMIN-UPCOMING');
    expect(eventCodes).not.toContain('TEST-ADMIN-PAST');
  });

  it('should return an empty list when no upcoming events exist', async () => {
    const response = await request(app)
      .get('/api/events');

    expect(response.statusCode).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.events).toEqual([]);
  });
});
