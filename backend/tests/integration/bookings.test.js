require('dotenv').config({
  path: require('path').resolve(__dirname, '../../../.env')
});
jest.setTimeout(30000);
const request = require('supertest');
const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');

const app = require('../../src/app');
const User = require('../../src/models/User');
const Event = require('../../src/models/Event');
const Booking = require('../../src/models/Booking');
const Notification = require('../../src/models/Notification');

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
    await Notification.deleteMany({ user: testUser._id });
  }

  await Event.deleteMany({ eventCode: /^TEST-BOOKING-/ });
});

afterAll(async () => {
  if (testUser) {
    await Booking.deleteMany({ user: testUser._id });
    await Notification.deleteMany({ user: testUser._id });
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
  it('should create a notification after successful booking', async () => {
  const event = await Event.create(createEvent());

  const response = await request(app)
    .post(`/api/events/${event._id}/book`)
    .set('Authorization', `Bearer ${userToken}`)
    .send({ tickets: 2 });

  expect(response.status).toBe(201);

  const notification = await Notification.findOne({
    user: testUser._id,
    type: 'BOOKING_CONFIRMED'
  });

  expect(notification).not.toBeNull();
  expect(notification.title).toBe('Booking Confirmed');
  expect(notification.message).toContain(event.name);
  expect(notification.message).toContain('2 ticket(s)');
  expect(notification.isRead).toBe(false);
});

});


describe('GET /api/bookings/me', () => {
  it('should return an empty list when the user has no bookings', async () => {
    const response = await request(app)
      .get('/api/bookings/me')
      .set('Authorization', `Bearer ${userToken}`);

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.bookings).toEqual([]);
  });

  it('should return the logged-in user bookings with event details', async () => {
    const event = await Event.create(createEvent());

    await Booking.create({
      user: testUser._id,
      event: event._id,
      tickets: 2,
      ticketPrice: event.ticketPrice,
      totalAmount: 1000
    });

    const response = await request(app)
      .get('/api/bookings/me')
      .set('Authorization', `Bearer ${userToken}`);

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.bookings).toHaveLength(1);

    const booking = response.body.bookings[0];

    expect(booking.tickets).toBe(2);
    expect(booking.ticketPrice).toBe(500);
    expect(booking.totalAmount).toBe(1000);
    expect(booking.status).toBe('CONFIRMED');

    expect(booking.event.name).toBe('Test Technology Conference');
    expect(booking.event.venue).toBe('Hyderabad');
    expect(booking.event.category).toBe('Technology');
  });

  it('should not return bookings belonging to another user', async () => {
    const event = await Event.create(createEvent());

    await Booking.create({
      user: new mongoose.Types.ObjectId(),
      event: event._id,
      tickets: 3,
      ticketPrice: event.ticketPrice,
      totalAmount: 1500
    });

    const response = await request(app)
      .get('/api/bookings/me')
      .set('Authorization', `Bearer ${userToken}`);

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.bookings).toHaveLength(0);
  });

  it('should reject requests without authentication', async () => {
    const response = await request(app)
      .get('/api/bookings/me');

    expect(response.status).toBe(401);
  });
});

describe('POST /api/bookings/:id/cancel', () => {
  it('should allow a user to cancel their own booking', async () => {
    const event = await Event.create(createEvent({
      seatsAvailable: 8
    }));

    const booking = await Booking.create({
      user: testUser._id,
      event: event._id,
      tickets: 2,
      ticketPrice: 500,
      totalAmount: 1000
    });

    const response = await request(app)
      .post(`/api/bookings/${booking._id}/cancel`)
      .set('Authorization', `Bearer ${userToken}`);

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.booking.status).toBe('CANCELLED');

    const updatedEvent = await Event.findById(event._id);
    expect(updatedEvent.seatsAvailable).toBe(10);

    const updatedBooking = await Booking.findById(booking._id);
    expect(updatedBooking.status).toBe('CANCELLED');
  });
  it('should create a notification after successful cancellation', async () => {
  const event = await Event.create(createEvent());

  const booking = await Booking.create({
    user: testUser._id,
    event: event._id,
    tickets: 2,
    ticketPrice: 500,
    totalAmount: 1000
  });

  const response = await request(app)
    .post(`/api/bookings/${booking._id}/cancel`)
    .set('Authorization', `Bearer ${userToken}`);

  expect(response.status).toBe(200);

  const notification = await Notification.findOne({
    user: testUser._id,
    type: 'BOOKING_CANCELLED'
  });

  expect(notification).not.toBeNull();
  expect(notification.title).toBe('Booking Cancelled');
  expect(notification.message).toContain(event.name);
  expect(notification.isRead).toBe(false);
});

  it('should reject cancellation without authentication', async () => {
    const response = await request(app)
      .post(`/api/bookings/${new mongoose.Types.ObjectId()}/cancel`);

    expect(response.status).toBe(401);
  });

  it('should reject cancellation of another user booking', async () => {
    const event = await Event.create(createEvent());

    const booking = await Booking.create({
      user: new mongoose.Types.ObjectId(),
      event: event._id,
      tickets: 2,
      ticketPrice: 500,
      totalAmount: 1000
    });

    const response = await request(app)
      .post(`/api/bookings/${booking._id}/cancel`)
      .set('Authorization', `Bearer ${userToken}`);

    expect(response.status).toBe(403);

    const unchangedBooking = await Booking.findById(booking._id);
    expect(unchangedBooking.status).toBe('CONFIRMED');
  });

  it('should reject cancellation when the event has already started', async () => {
    const event = await Event.create(createEvent({
      date: new Date(Date.now() - 86400000),
      seatsAvailable: 8
    }));

    const booking = await Booking.create({
      user: testUser._id,
      event: event._id,
      tickets: 2,
      ticketPrice: 500,
      totalAmount: 1000
    });

    const response = await request(app)
      .post(`/api/bookings/${booking._id}/cancel`)
      .set('Authorization', `Bearer ${userToken}`);

    expect(response.status).toBe(400);

    const unchangedBooking = await Booking.findById(booking._id);
    const unchangedEvent = await Event.findById(event._id);

    expect(unchangedBooking.status).toBe('CONFIRMED');
    expect(unchangedEvent.seatsAvailable).toBe(8);
  });

  it('should reject cancelling the same booking twice', async () => {
    const event = await Event.create(createEvent({
      seatsAvailable: 8
    }));

    const booking = await Booking.create({
      user: testUser._id,
      event: event._id,
      tickets: 2,
      ticketPrice: 500,
      totalAmount: 1000
    });

    await request(app)
      .post(`/api/bookings/${booking._id}/cancel`)
      .set('Authorization', `Bearer ${userToken}`);

    const response = await request(app)
      .post(`/api/bookings/${booking._id}/cancel`)
      .set('Authorization', `Bearer ${userToken}`);

    expect(response.status).toBe(400);

    const updatedEvent = await Event.findById(event._id);
    expect(updatedEvent.seatsAvailable).toBe(10);
  });

  it('should restore seats only once when cancellation requests happen at the same time', async () => {
  const event = await Event.create(
  createEvent({
    seatsAvailable: 8
  })
);

  const booking = await Booking.create({
    user: testUser._id,
    event: event._id,
    tickets: 2,
    ticketPrice: 500,
    totalAmount: 1000,
    status: 'CONFIRMED'
  });

  const cancellationRequests = await Promise.all([
    request(app)
      .post(`/api/bookings/${booking._id}/cancel`)
      .set('Authorization', `Bearer ${userToken}`),

    request(app)
      .post(`/api/bookings/${booking._id}/cancel`)
      .set('Authorization', `Bearer ${userToken}`)
  ]);

  const responseStatuses = cancellationRequests
    .map((response) => response.status)
    .sort();

  expect(responseStatuses).toEqual([200, 400]);

  const updatedEvent = await Event.findById(event._id);
  const updatedBooking = await Booking.findById(booking._id);

  expect(updatedEvent.seatsAvailable).toBe(10);
  expect(updatedBooking.status).toBe('CANCELLED');
});

  it('should reject an invalid booking ID', async () => {
    const response = await request(app)
      .post('/api/bookings/invalid-id/cancel')
      .set('Authorization', `Bearer ${userToken}`);

    expect(response.status).toBe(400);
    expect(response.body.success).toBe(false);
  });

  it('should return 404 when the booking does not exist', async () => {
    const response = await request(app)
      .post(`/api/bookings/${new mongoose.Types.ObjectId()}/cancel`)
      .set('Authorization', `Bearer ${userToken}`);

    expect(response.status).toBe(404);
  });
});


describe('PUT /api/bookings/:id', () => {
  it('should allow a user to increase their ticket quantity', async () => {
    const event = await Event.create(createEvent({
      seatsAvailable: 8
    }));

    const booking = await Booking.create({
      user: testUser._id,
      event: event._id,
      tickets: 2,
      ticketPrice: 500,
      totalAmount: 1000
    });

    const response = await request(app)
      .put(`/api/bookings/${booking._id}`)
      .set('Authorization', `Bearer ${userToken}`)
      .send({ tickets: 4 });

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.booking.tickets).toBe(4);
    expect(response.body.booking.totalAmount).toBe(2000);

    const updatedEvent = await Event.findById(event._id);
    expect(updatedEvent.seatsAvailable).toBe(6);
  });

  it('should restore seats when ticket quantity is decreased', async () => {
    const event = await Event.create(createEvent({
      seatsAvailable: 6
    }));

    const booking = await Booking.create({
      user: testUser._id,
      event: event._id,
      tickets: 4,
      ticketPrice: 500,
      totalAmount: 2000
    });

    const response = await request(app)
      .put(`/api/bookings/${booking._id}`)
      .set('Authorization', `Bearer ${userToken}`)
      .send({ tickets: 2 });

    expect(response.status).toBe(200);
    expect(response.body.booking.tickets).toBe(2);
    expect(response.body.booking.totalAmount).toBe(1000);

    const updatedEvent = await Event.findById(event._id);
    expect(updatedEvent.seatsAvailable).toBe(8);
  });

  it('should reject zero, negative and decimal ticket quantities', async () => {
    const event = await Event.create(createEvent({
      seatsAvailable: 8
    }));

    const booking = await Booking.create({
      user: testUser._id,
      event: event._id,
      tickets: 2,
      ticketPrice: 500,
      totalAmount: 1000
    });

    for (const tickets of [0, -1, 2.5]) {
      const response = await request(app)
        .put(`/api/bookings/${booking._id}`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({ tickets });

      expect(response.status).toBe(400);
    }

    const unchangedBooking = await Booking.findById(booking._id);
    const unchangedEvent = await Event.findById(event._id);

    expect(unchangedBooking.tickets).toBe(2);
    expect(unchangedEvent.seatsAvailable).toBe(8);
  });

  it('should reject quantity increases when seats are insufficient', async () => {
    const event = await Event.create(createEvent({
      seatsAvailable: 2
    }));

    const booking = await Booking.create({
      user: testUser._id,
      event: event._id,
      tickets: 2,
      ticketPrice: 500,
      totalAmount: 1000
    });

    const response = await request(app)
      .put(`/api/bookings/${booking._id}`)
      .set('Authorization', `Bearer ${userToken}`)
      .send({ tickets: 5 });

    expect(response.status).toBe(400);

    const unchangedBooking = await Booking.findById(booking._id);
    const unchangedEvent = await Event.findById(event._id);

    expect(unchangedBooking.tickets).toBe(2);
    expect(unchangedEvent.seatsAvailable).toBe(2);
  });

  it('should reject editing another user booking', async () => {
    const event = await Event.create(createEvent());

    const booking = await Booking.create({
      user: new mongoose.Types.ObjectId(),
      event: event._id,
      tickets: 2,
      ticketPrice: 500,
      totalAmount: 1000
    });

    const response = await request(app)
      .put(`/api/bookings/${booking._id}`)
      .set('Authorization', `Bearer ${userToken}`)
      .send({ tickets: 3 });

    expect(response.status).toBe(403);
  });

  it('should reject editing a cancelled booking', async () => {
    const event = await Event.create(createEvent());

    const booking = await Booking.create({
      user: testUser._id,
      event: event._id,
      tickets: 2,
      ticketPrice: 500,
      totalAmount: 1000,
      status: 'CANCELLED'
    });

    const response = await request(app)
      .put(`/api/bookings/${booking._id}`)
      .set('Authorization', `Bearer ${userToken}`)
      .send({ tickets: 3 });

    expect(response.status).toBe(400);
  });

  it('should reject editing a booking for a past event', async () => {
    const event = await Event.create(createEvent({
      date: new Date(Date.now() - 86400000)
    }));

    const booking = await Booking.create({
      user: testUser._id,
      event: event._id,
      tickets: 2,
      ticketPrice: 500,
      totalAmount: 1000
    });

    const response = await request(app)
      .put(`/api/bookings/${booking._id}`)
      .set('Authorization', `Bearer ${userToken}`)
      .send({ tickets: 3 });

    expect(response.status).toBe(400);
  });

  it('should reject editing without authentication', async () => {
    const response = await request(app)
      .put(`/api/bookings/${new mongoose.Types.ObjectId()}`)
      .send({ tickets: 3 });

    expect(response.status).toBe(401);
  });

  it('should reject an invalid booking ID', async () => {
    const response = await request(app)
      .put('/api/bookings/invalid-id')
      .set('Authorization', `Bearer ${userToken}`)
      .send({ tickets: 3 });

    expect(response.status).toBe(400);
  });

  it('should return 404 when the booking does not exist', async () => {
    const response = await request(app)
      .put(`/api/bookings/${new mongoose.Types.ObjectId()}`)
      .set('Authorization', `Bearer ${userToken}`)
      .send({ tickets: 3 });

    expect(response.status).toBe(404);
  });
});

