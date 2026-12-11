require('dotenv').config();

const request = require('supertest');
const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');
const app = require('../../src/app');
const User = require('../../src/models/User');
const Event = require('../../src/models/Event');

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


describe('GET /api/events/search', () => {
  const searchEvents = [
    {
      ...eventData,
      eventCode: 'TEST-ADMIN-SEARCH-1',
      name: 'JavaScript Developer Conference',
      venue: 'Hyderabad Tech Park',
      category: 'Technology',
      date: new Date(Date.now() + 86400000).toISOString(),
      ticketPrice: 500
    },
    {
      ...eventData,
      eventCode: 'TEST-ADMIN-SEARCH-2',
      name: 'Music Night',
      venue: 'Vijayawada Auditorium',
      category: 'Music',
      date: new Date(Date.now() + 172800000).toISOString(),
      ticketPrice: 1000
    },
    {
      ...eventData,
      eventCode: 'TEST-ADMIN-SEARCH-3',
      name: 'React Workshop',
      venue: 'Hyderabad Convention Centre',
      category: 'Technology',
      date: new Date(Date.now() + 259200000).toISOString(),
      ticketPrice: 300
    }
  ];

  beforeEach(async () => {
    await Promise.all(
      searchEvents.map((event) =>
        request(app)
          .post('/api/events')
          .set('Authorization', `Bearer ${adminToken}`)
          .send(event)
      )
    );
  });

  it('should search events by name', async () => {
    const response = await request(app)
      .get('/api/events/search')
      .query({ name: 'JavaScript' });

    expect(response.statusCode).toBe(200);
    expect(response.body.events).toHaveLength(1);
    expect(response.body.events[0].name).toBe(
      'JavaScript Developer Conference'
    );
  });

  it('should search events by venue', async () => {
    const response = await request(app)
      .get('/api/events/search')
      .query({ venue: 'Hyderabad' });

    expect(response.statusCode).toBe(200);
    expect(response.body.events).toHaveLength(2);
  });

  it('should filter events by category', async () => {
    const response = await request(app)
      .get('/api/events/search')
      .query({ category: 'Technology' });

    expect(response.statusCode).toBe(200);
    expect(response.body.events).toHaveLength(2);
  });

  it('should filter events by minimum and maximum ticket price', async () => {
    const response = await request(app)
      .get('/api/events/search')
      .query({
        minPrice: 400,
        maxPrice: 800
      });

    expect(response.statusCode).toBe(200);
    expect(response.body.events).toHaveLength(1);
    expect(response.body.events[0].ticketPrice).toBe(500);
  });

  it('should return an empty list when no events match', async () => {
    const response = await request(app)
      .get('/api/events/search')
      .query({ name: 'Nonexistent Event' });

    expect(response.statusCode).toBe(200);
    expect(response.body.events).toEqual([]);
  });

  it('should filter events by start and end date', async () => {
  const startDate = new Date(Date.now() + 12 * 60 * 60 * 1000);
  const endDate = new Date(Date.now() + 2.5 * 86400000);

  const response = await request(app)
    .get(
      `/api/events/search?startDate=${startDate.toISOString()}&endDate=${endDate.toISOString()}`
    );

  expect(response.status).toBe(200);
  expect(response.body.events.length).toBe(2);
});

it('should filter events from a specified start date', async () => {
  const startDate = new Date(Date.now() + 1.5 * 86400000);

  const response = await request(app)
    .get(`/api/events/search?startDate=${startDate.toISOString()}`);

  expect(response.status).toBe(200);
  expect(response.body.events.length).toBe(2);
});

it('should reject an invalid minimum ticket price', async () => {
  const response = await request(app)
    .get('/api/events/search?minPrice=abc');

  expect(response.status).toBe(400);
  expect(response.body.success).toBe(false);
});

it('should reject an invalid start date', async () => {
  const response = await request(app)
    .get('/api/events/search?startDate=invalid-date');

  expect(response.status).toBe(400);
  expect(response.body.success).toBe(false);
});

});

describe('PUT /api/events/:id', () => {
  it('should allow an admin to update an event', async () => {
    const createdEvent = await Event.create(eventData);

    const updatedDetails = {
      name: 'Updated Tech Conference',
      venue: 'Hyderabad International Convention Centre'
    };

    const response = await request(app)
      .put(`/api/events/${createdEvent._id}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send(updatedDetails);

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.event.name).toBe(updatedDetails.name);
    expect(response.body.event.venue).toBe(updatedDetails.venue);
  });


  it('should reject normal users from updating events', async () => {
    const createdEvent = await Event.create(eventData);

    const response = await request(app)
      .put(`/api/events/${createdEvent._id}`)
      .set('Authorization', `Bearer ${userToken}`)
      .send({ name: 'Unauthorized Update' });

    expect(response.status).toBe(403);
    expect(response.body.success).toBe(false);
  });

  it('should reject requests without authentication', async () => {
    const createdEvent = await Event.create(eventData);

    const response = await request(app)
      .put(`/api/events/${createdEvent._id}`)
      .send({ name: 'Unauthenticated Update' });

    expect(response.status).toBe(401);
    expect(response.body.success).toBe(false);
  });

  it('should return 404 when the event does not exist', async () => {
    const nonExistingId = new mongoose.Types.ObjectId();

    const response = await request(app)
      .put(`/api/events/${nonExistingId}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ name: 'Updated Event' });

    expect(response.status).toBe(404);
    expect(response.body.success).toBe(false);
  });

});


describe('DELETE /api/events/:id', () => {
  it('should allow an admin to delete an event', async () => {
    const createdEvent = await Event.create(eventData);

    const response = await request(app)
      .delete(`/api/events/${createdEvent._id}`)
      .set('Authorization', `Bearer ${adminToken}`);

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);

    const deletedEvent = await Event.findById(createdEvent._id);

    expect(deletedEvent).toBeNull();
  });

  it('should reject normal users from deleting events', async () => {
    const createdEvent = await Event.create(eventData);

    const response = await request(app)
      .delete(`/api/events/${createdEvent._id}`)
      .set('Authorization', `Bearer ${userToken}`);

    expect(response.status).toBe(403);
    expect(response.body.success).toBe(false);

    const existingEvent = await Event.findById(createdEvent._id);
    expect(existingEvent).not.toBeNull();
  });

  it('should reject requests without authentication', async () => {
    const createdEvent = await Event.create(eventData);

    const response = await request(app)
      .delete(`/api/events/${createdEvent._id}`);

    expect(response.status).toBe(401);
    expect(response.body.success).toBe(false);
  });

  it('should return 404 when the event does not exist', async () => {
    const nonExistingId = new mongoose.Types.ObjectId();

    const response = await request(app)
      .delete(`/api/events/${nonExistingId}`)
      .set('Authorization', `Bearer ${adminToken}`);

    expect(response.status).toBe(404);
    expect(response.body.success).toBe(false);
  });

});


describe('POST /api/events/:id/add-seats', () => {
  it('should allow an admin to add seats to an event', async () => {
    const createdEvent = await Event.create(eventData);

    const response = await request(app)
      .post(`/api/events/${createdEvent._id}/add-seats`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ seats: 50 });

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.event.seatsAvailable).toBe(150);

    const updatedEvent = await Event.findById(createdEvent._id);
    expect(updatedEvent.seatsAvailable).toBe(150);
  });

  it('should reject normal users from adding seats', async () => {
    const createdEvent = await Event.create(eventData);

    const response = await request(app)
      .post(`/api/events/${createdEvent._id}/add-seats`)
      .set('Authorization', `Bearer ${userToken}`)
      .send({ seats: 50 });

    expect(response.status).toBe(403);
  });

  it('should reject requests without authentication', async () => {
    const createdEvent = await Event.create(eventData);

    const response = await request(app)
      .post(`/api/events/${createdEvent._id}/add-seats`)
      .send({ seats: 50 });

    expect(response.status).toBe(401);
  });

  it('should reject zero or negative seats', async () => {
    const createdEvent = await Event.create(eventData);

    const response = await request(app)
      .post(`/api/events/${createdEvent._id}/add-seats`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ seats: 0 });

    expect(response.status).toBe(400);
  });

  it('should reject decimal seat counts', async () => {
    const createdEvent = await Event.create(eventData);

    const response = await request(app)
      .post(`/api/events/${createdEvent._id}/add-seats`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ seats: 2.5 });

    expect(response.status).toBe(400);
  });

  it('should return 404 when the event does not exist', async () => {
    const nonExistingId = new mongoose.Types.ObjectId();

    const response = await request(app)
      .post(`/api/events/${nonExistingId}/add-seats`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ seats: 50 });

    expect(response.status).toBe(404);
  });
});
