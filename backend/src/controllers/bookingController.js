const Booking = require('../models/Booking');
const Event = require('../models/Event');
const Notification = require('../models/Notification');
const mongoose = require('mongoose');

const getMyBookings = async (req, res) => {
  try {
    const bookings = await Booking.find({
      user: req.user.userId
    })
      .populate('event', 'name venue category date ticketPrice')
      .sort({ bookingDate: -1 });

    return res.status(200).json({
      success: true,
      bookings
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Unable to fetch bookings'
    });
  }
};

const createBookingError = (statusCode, message) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};

const cancelBooking = async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({
      success: false,
      message: 'Invalid booking ID'
    });
  }
  const session = await mongoose.startSession();

  try {
    let cancelledBooking;

    await session.withTransaction(async () => {
      const booking = await Booking.findById(req.params.id).session(session);

      if (!booking) {
        throw createBookingError(404, 'Booking not found');
      }

      if (booking.user.toString() !== req.user.userId) {
        throw createBookingError(
          403,
          'You are not allowed to cancel this booking'
        );
      }

      if (booking.status !== 'CONFIRMED') {
        throw createBookingError(
          400,
          'Booking has already been cancelled'
        );
      }

      const event = await Event.findById(booking.event).session(session);

      if (!event) {
        throw createBookingError(404, 'Event not found');
      }

      if (event.date <= new Date()) {
        throw createBookingError(
          400,
          'Cannot cancel booking after the event has started'
        );
      }

      const updatedBooking = await Booking.findOneAndUpdate(
        {
          _id: booking._id,
          user: req.user.userId,
          status: 'CONFIRMED'
        },
        {
          $set: { status: 'CANCELLED' }
        },
        {
          session,
          returnDocument: 'after'
        }
      );

      if (!updatedBooking) {
        throw createBookingError(
          400,
          'Booking has already been cancelled'
        );
      }

      const updatedEvent = await Event.findOneAndUpdate(
        {
          _id: booking.event,
          date: { $gt: new Date() }
        },
        {
          $inc: { seatsAvailable: booking.tickets }
        },
        {
          session,
          returnDocument: 'after'
        }
      );

      if (!updatedEvent) {
        throw createBookingError(
          400,
          'Cannot restore seats because the event has started or is unavailable'
        );
      }

      cancelledBooking = updatedBooking;
      // Create a notification within the cancellation transaction.
await Notification.create(
  [
    {
      user: req.user.userId,
      title: 'Booking Cancelled',
      message: `Your booking for ${event.name} has been cancelled.`,
      type: 'BOOKING_CANCELLED'
    }
  ],
  { session }
);
    });

    return res.status(200).json({
      success: true,
      message: 'Booking cancelled successfully',
      booking: cancelledBooking
    });
  } catch (error) {
    return res.status(error.statusCode || 500).json({
      success: false,
      message: error.statusCode
        ? error.message
        : 'Unable to cancel booking'
    });
  } finally {
    await session.endSession();
  }
};

const updateBooking = async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({
      success: false,
      message: 'Invalid booking ID'
    });
  }

  const { tickets } = req.body;

  if (!Number.isInteger(tickets) || tickets < 1) {
    return res.status(400).json({
      success: false,
      message: 'Ticket quantity must be a positive integer'
    });
  }

  const session = await mongoose.startSession();

  try {
    let updatedBooking;

    await session.withTransaction(async () => {
      const booking = await Booking.findById(req.params.id).session(session);

      if (!booking) {
        throw createBookingError(404, 'Booking not found');
      }

      if (booking.user.toString() !== req.user.userId) {
        throw createBookingError(
          403,
          'You are not allowed to edit this booking'
        );
      }

      if (booking.status !== 'CONFIRMED') {
        throw createBookingError(400, 'Only confirmed bookings can be edited');
      }

      const event = await Event.findById(booking.event).session(session);

      if (!event) {
        throw createBookingError(404, 'Event not found');
      }

      if (event.date <= new Date()) {
        throw createBookingError(
          400,
          'Cannot edit booking after the event has started'
        );
      }

      const difference = tickets - booking.tickets;

      if (difference > 0) {
        const seatUpdate = await Event.updateOne(
          {
            _id: event._id,
            date: { $gt: new Date() },
            seatsAvailable: { $gte: difference }
          },
          { $inc: { seatsAvailable: -difference } },
          { session }
        );

        if (seatUpdate.modifiedCount !== 1) {
          throw createBookingError(
            400,
            'Not enough seats available'
          );
        }
      } else if (difference < 0) {
        await Event.updateOne(
          { _id: event._id },
          { $inc: { seatsAvailable: Math.abs(difference) } },
          { session }
        );
      }

      updatedBooking = await Booking.findOneAndUpdate(
        {
          _id: booking._id,
          user: req.user.userId,
          status: 'CONFIRMED',
          tickets: booking.tickets
        },
        {
          $set: {
            tickets,
            totalAmount: tickets * booking.ticketPrice
          }
        },
        {
          session,
          returnDocument: 'after'
        }
      );

      if (!updatedBooking) {
        throw createBookingError(
          400,
          'Booking could not be updated. Please try again'
        );
      }

      await Notification.create(
        [
          {
            user: req.user.userId,
            title: 'Booking Updated',
            message: `Your booking for ${event.name} has been updated to ${tickets} ticket(s).`,
            type: 'BOOKING_UPDATED'
          }
        ],
        { session }
      );
    });

    return res.status(200).json({
      success: true,
      message: 'Booking updated successfully',
      booking: updatedBooking
    });
  } catch (error) {
    return res.status(error.statusCode || 500).json({
      success: false,
      message: error.statusCode
        ? error.message
        : 'Unable to update booking'
    });
  } finally {
    await session.endSession();
  }
};

module.exports = {
  getMyBookings,
  cancelBooking,
  updateBooking
};
