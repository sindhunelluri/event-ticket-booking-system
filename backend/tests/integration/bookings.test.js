require('dotenv').config();
jest.setTimeout(30000);
const request = require('supertest');
const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');

const app = require('../../src/app');
const User = require('../../src/models/User');
const Event = require('../../src/models/Event');
const Booking = require('../../src/models/Booking');

let userToken;
let testUser;

const createEvent = (overrides = {}) => ({
  eventCode: `TEST-BOOKING-${new mongoose.Types.ObjectId()}`,
  name: 'Test Technology Conference',
  venue: 'Hyderabad',
  category: 'Technology',
  date: new Date(Date.now() + 86400000),
  ticketPrice: 500,
  seatsAvailable: 10,
  ...overrides
});

beforeAll(async () => {
  await mongoose.connect(process.env.MONGODB_URI);

  await User.deleteMany({ email: 'bookingtest@gmail.com' });

  testUser = await User.create({
    name: 'Booking Test User',
    email: 'bookingtest@gmail.com',
    password: 'hashed-test-password'
  });

  userToken = jwt.sign(
    { userId: testUser._id, role: testUser.role },
    process.env.JWT_SECRET,
    { expiresIn: '1d' }
  );
});

afterEach(async () => {
  if (testUser) {
    await Booking.deleteMany({ user: testUser._id });
  }

  await Event.deleteMany({ eventCode: /^TEST-BOOKING-/ });
});

afterAll(async () => {
  if (testUser) {
    await Booking.deleteMany({ user: testUser._id });
    await User.deleteOne({ email: 'bookingtest@gmail.com' });
  }

  await Event.deleteMany({ eventCode: /^TEST-BOOKING-/ });

  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
});

describe('POST /api/events/:id/book', () => {
  it('should allow a logged-in user to book tickets', async () => {
    const event = await Event.create(createEvent());

    const response = await request(app)
      .post(`/api/events/${event._id}/book`)
      .set('Authorization', `Bearer ${userToken}`)
      .send({ tickets: 2 });

    expect(response.status).toBe(201);
    expect(response.body.success).toBe(true);
    expect(response.body.booking.tickets).toBe(2);
    expect(response.body.booking.ticketPrice).toBe(500);
    expect(response.body.booking.totalAmount).toBe(1000);
    expect(response.body.booking.status).toBe('CONFIRMED');

    const updatedEvent = await Event.findById(event._id);
    expect(updatedEvent.seatsAvailable).toBe(8);

    const savedBooking = await Booking.findOne({ user: testUser._id });
    expect(savedBooking).not.toBeNull();
  });

  it('should reject booking without authentication', async () => {
    const event = await Event.create(createEvent());

    const response = await request(app)
      .post(`/api/events/${event._id}/book`)
      .send({ tickets: 2 });

    expect(response.status).toBe(401);
  });

  it('should reject zero or negative ticket counts', async () => {
    const event = await Event.create(createEvent());

    const response = await request(app)
      .post(`/api/events/${event._id}/book`)
      .set('Authorization', `Bearer ${userToken}`)
      .send({ tickets: 0 });

    expect(response.status).toBe(400);

    const unchangedEvent = await Event.findById(event._id);
    expect(unchangedEvent.seatsAvailable).toBe(10);
  });

  it('should reject decimal ticket counts', async () => {
    const event = await Event.create(createEvent());

    const response = await request(app)
      .post(`/api/events/${event._id}/book`)
      .set('Authorization', `Bearer ${userToken}`)
      .send({ tickets: 2.5 });

    expect(response.status).toBe(400);
  });

  it('should reject bookings when tickets exceed available seats', async () => {
    const event = await Event.create(
      createEvent({ seatsAvailable: 2 })
    );

    const response = await request(app)
      .post(`/api/events/${event._id}/book`)
      .set('Authorization', `Bearer ${userToken}`)
      .send({ tickets: 3 });

    expect(response.status).toBe(400);

    const unchangedEvent = await Event.findById(event._id);
    expect(unchangedEvent.seatsAvailable).toBe(2);
  });

  it('should reject bookings for past events', async () => {
    const event = await Event.create(
      createEvent({
        date: new Date(Date.now() - 86400000)
      })
    );

    const response = await request(app)
      .post(`/api/events/${event._id}/book`)
      .set('Authorization', `Bearer ${userToken}`)
      .send({ tickets: 1 });

    expect(response.status).toBe(400);
  });

  it('should return 404 when the event does not exist', async () => {
    const nonExistingId = new mongoose.Types.ObjectId();

    const response = await request(app)
      .post(`/api/events/${nonExistingId}/book`)
      .set('Authorization', `Bearer ${userToken}`)
      .send({ tickets: 1 });

    expect(response.status).toBe(404);
  });
  
  it('should prevent overselling when users book at the same time', async () => {
    const event = await Event.create(
      createEvent({ seatsAvailable: 10 })
    );

    const bookingRequests = await Promise.all([
      request(app)
        .post(`/api/events/${event._id}/book`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({ tickets: 6 }),

      request(app)
        .post(`/api/events/${event._id}/book`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({ tickets: 6 })
    ]);

    const successfulBookings = bookingRequests.filter(
      (response) => response.status === 201
    );

    const rejectedBookings = bookingRequests.filter(
      (response) => response.status === 400
    );

    const updatedEvent = await Event.findById(event._id);

    expect(successfulBookings).toHaveLength(1);
    expect(rejectedBookings).toHaveLength(1);
    expect(updatedEvent.seatsAvailable).toBe(4);
  });

});
