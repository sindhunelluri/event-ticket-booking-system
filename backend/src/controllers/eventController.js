const mongoose = require('mongoose');
const Event = require('../models/Event');
const Booking = require('../models/Booking');
const Notification = require('../models/Notification');

// Admin creates a new event
const createEvent = async (req, res) => {
  try {
    const {
      eventCode,
      name,
      venue,
      category,
      date,
      ticketPrice,
      seatsAvailable
    } = req.body;

    // Validate required fields
    if (
      !eventCode ||
      !name ||
      !venue ||
      !category ||
      !date ||
      ticketPrice === undefined ||
      seatsAvailable === undefined
    ) {
      return res.status(400).json({
        success: false,
        message: 'All event fields are required'
      });
    }

    // Validate date
    const eventDate = new Date(date);

    if (Number.isNaN(eventDate.getTime())) {
      return res.status(400).json({
        success: false,
        message: 'Invalid event date'
      });
    }

    if (eventDate <= new Date()) {
      return res.status(400).json({
        success: false,
        message: 'Event date must be in the future'
      });
    }

    // Validate ticket price
    if (
      typeof ticketPrice !== 'number' ||
      !Number.isFinite(ticketPrice) ||
      ticketPrice < 0
    ) {
      return res.status(400).json({
        success: false,
        message: 'Ticket price must be a valid non-negative number'
      });
    }

    // Validate available seats
    if (
      !Number.isInteger(seatsAvailable) ||
      seatsAvailable < 0
    ) {
      return res.status(400).json({
        success: false,
        message: 'Available seats must be a non-negative whole number'
      });
    }

    // Check whether event code already exists
    const normalizedEventCode = eventCode.trim().toUpperCase();

    const existingEvent = await Event.findOne({
      eventCode: normalizedEventCode
    });

    if (existingEvent) {
      return res.status(409).json({
        success: false,
        message: 'Event code already exists'
      });
    }

    // Create event
    const event = await Event.create({
      eventCode: normalizedEventCode,
      name,
      venue,
      category,
      date: eventDate,
      ticketPrice,
      seatsAvailable
    });

    return res.status(201).json({
      success: true,
      message: 'Event created successfully',
      event
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: 'Event code already exists'
      });
    }

    if (error.name === 'ValidationError') {
      return res.status(400).json({
        success: false,
        message: 'Invalid event details'
      });
    }

    return res.status(500).json({
      success: false,
      message: 'Failed to create event'
    });
  }
};



const getUpcomingEvents = async (req, res) => {
  try {
    const events = await Event.find({
      date: { $gt: new Date() }
    })
      .select('eventCode name venue category date ticketPrice seatsAvailable')
      .sort({ date: 1 });

    return res.status(200).json({
      success: true,
      count: events.length,
      events
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve upcoming events'
    });
  }
};


const searchEvents = async (req, res) => {
  try {
    const {
      name,
      venue,
      category,
      minPrice,
      maxPrice,
      startDate,
      endDate
    } = req.query;

    // Validate ticket price filters
    if (
      (minPrice !== undefined &&
        (!Number.isFinite(Number(minPrice)) || Number(minPrice) < 0)) ||
      (maxPrice !== undefined &&
        (!Number.isFinite(Number(maxPrice)) || Number(maxPrice) < 0))
    ) {
      return res.status(400).json({
        success: false,
        message: 'Ticket price filters must be valid non-negative numbers'
      });
    }

    // Validate date filters
    if (
      (startDate && Number.isNaN(new Date(startDate).getTime())) ||
      (endDate && Number.isNaN(new Date(endDate).getTime()))
    ) {
      return res.status(400).json({
        success: false,
        message: 'Invalid date filter'
      });
    }

    // Validate date range
    if (startDate && endDate && new Date(startDate) > new Date(endDate)) {
      return res.status(400).json({
        success: false,
        message: 'Start date cannot be after end date'
      });
    }

    // Validate price range
    if (
      minPrice !== undefined &&
      maxPrice !== undefined &&
      Number(minPrice) > Number(maxPrice)
    ) {
      return res.status(400).json({
        success: false,
        message: 'Minimum price cannot exceed maximum price'
      });
    }

    let filter = {
      date: { $gt: new Date() }
    };

    if (name) {
      filter.name = { $regex: name, $options: 'i' };
    }

    if (venue) {
      filter.venue = { $regex: venue, $options: 'i' };
    }

    if (category) {
      filter.category = category;
    }

    // Filter events by date range
    if (startDate) {
      filter.date.$gte = new Date(startDate);
    }

    if (endDate) {
      filter.date.$lte = new Date(endDate);
    }

    // Filter events by ticket price
    if (minPrice !== undefined || maxPrice !== undefined) {
      filter.ticketPrice = {};

      if (minPrice !== undefined) {
        filter.ticketPrice.$gte = Number(minPrice);
      }

      if (maxPrice !== undefined) {
        filter.ticketPrice.$lte = Number(maxPrice);
      }
    }

    const events = await Event.find(filter)
      .select('eventCode name venue category date ticketPrice seatsAvailable')
      .sort({ date: 1 });

    return res.status(200).json({
      success: true,
      count: events.length,
      events
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Failed to search events'
    });
  }
};


// Admin updates an existing event

const updateEvent = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid event ID'
      });
    }

    const event = await Event.findById(req.params.id);

    if (!event) {
      return res.status(404).json({
        success: false,
        message: 'Event not found'
      });
    }

    const {
      eventCode,
      name,
      venue,
      category,
      date,
      ticketPrice,
      seatsAvailable
    } = req.body;

    // Validate event code
    if (eventCode !== undefined) {
      if (typeof eventCode !== 'string' || !eventCode.trim()) {
        return res.status(400).json({
          success: false,
          message: 'Event code cannot be empty'
        });
      }

      const normalizedEventCode = eventCode.trim().toUpperCase();

      const existingEvent = await Event.findOne({
        eventCode: normalizedEventCode,
        _id: { $ne: event._id }
      });

      if (existingEvent) {
        return res.status(409).json({
          success: false,
          message: 'Event code already exists'
        });
      }

      event.eventCode = normalizedEventCode;
    }

    // Validate text fields
    for (const [fieldName, fieldValue] of Object.entries({
      name,
      venue,
      category
    })) {
      if (fieldValue !== undefined) {
        if (typeof fieldValue !== 'string' || !fieldValue.trim()) {
          return res.status(400).json({
            success: false,
            message: `${fieldName} cannot be empty`
          });
        }

        event[fieldName] = fieldValue.trim();
      }
    }

    // Validate event date
    if (date !== undefined) {
      const updatedDate = new Date(date);

      if (Number.isNaN(updatedDate.getTime())) {
        return res.status(400).json({
          success: false,
          message: 'Invalid event date'
        });
      }

      if (updatedDate <= new Date()) {
        return res.status(400).json({
          success: false,
          message: 'Event date must be in the future'
        });
      }

      event.date = updatedDate;
    }

    // Validate ticket price
    if (ticketPrice !== undefined) {
      if (
        typeof ticketPrice !== 'number' ||
        !Number.isFinite(ticketPrice) ||
        ticketPrice < 0
      ) {
        return res.status(400).json({
          success: false,
          message: 'Ticket price must be a valid non-negative number'
        });
      }

      event.ticketPrice = ticketPrice;
    }

    // Validate available seats
    if (seatsAvailable !== undefined) {
      if (!Number.isInteger(seatsAvailable) || seatsAvailable < 0) {
        return res.status(400).json({
          success: false,
          message: 'Available seats must be a non-negative whole number'
        });
      }

      event.seatsAvailable = seatsAvailable;
    }

    // Save updated event details
    await event.save();

    // Find customers who have confirmed bookings for this event.
    const customerIds = await Booking.distinct('user', {
      event: event._id,
      status: 'CONFIRMED'
    });

    // Send one notification to each booked customer.
    if (customerIds.length > 0) {
      try {
        const notifications = customerIds.map((customerId) => ({
          user: customerId,
          title: 'Event Updated',
          message: `The event "${event.name}" has been updated. Please check the latest event details.`,
          type: 'EVENT_UPDATED'
        }));

        await Notification.insertMany(notifications);
      } catch (notificationError) {
        console.error('Event update notification error:', notificationError);
      }
    }

    return res.status(200).json({
      success: true,
      message: 'Event updated successfully',
      event
    });
  } catch (error) {
    if (error.name === 'ValidationError') {
      return res.status(400).json({
        success: false,
        message: 'Invalid event details'
      });
    }

    return res.status(500).json({
      success: false,
      message: 'Failed to update event'
    });
  }
};



// Admin deletes an existing event
const deleteEvent = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid event ID'
      });
    }
    const event = await Event.findById(req.params.id);

    if (!event) {
      return res.status(404).json({
        success: false,
        message: 'Event not found'
      });
    }

    await Event.findByIdAndDelete(req.params.id);

    return res.status(200).json({
      success: true,
      message: 'Event deleted successfully'
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Failed to delete event'
    });
  }
};


const addSeats = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid event ID'
      });
    }
    const { seats } = req.body;

    if (!Number.isInteger(seats) || seats <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Seats must be a positive whole number'
      });
    }

    const event = await Event.findById(req.params.id);

    if (!event) {
      return res.status(404).json({
        success: false,
        message: 'Event not found'
      });
    }

    event.seatsAvailable += seats;
    await event.save();

    return res.status(200).json({
      success: true,
      message: 'Seats added successfully',
      event
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Failed to add seats'
    });
  }
};



const bookTickets = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid event ID'
      });
    }

    const { tickets } = req.body;

    if (!Number.isInteger(tickets) || tickets < 1) {
      return res.status(400).json({
        success: false,
        message: 'Ticket count must be a positive whole number'
      });
    }

    const event = await Event.findById(req.params.id);

    if (!event) {
      return res.status(404).json({
        success: false,
        message: 'Event not found'
      });
    }

    if (event.date <= new Date()) {
      return res.status(400).json({
        success: false,
        message: 'Cannot book tickets for an event that has started'
      });
    }

    // Reduce seats only if enough are still available.
    const updatedEvent = await Event.findOneAndUpdate(
      {
        _id: event._id,
        date: { $gt: new Date() },
        seatsAvailable: { $gte: tickets }
      },
      {
        $inc: { seatsAvailable: -tickets }
      },
      { returnDocument: 'after' }
    );

    if (!updatedEvent) {
      return res.status(400).json({
        success: false,
        message: 'Not enough seats available'
      });
    }

    try {
      const booking = await Booking.create({
        user: req.user.userId,
        event: event._id,
        tickets,
        ticketPrice: event.ticketPrice,
        totalAmount: event.ticketPrice * tickets
      });

      // Create a notification after a successful booking.
      try {
        await Notification.create({
          user: req.user.userId,
          title: 'Booking Confirmed',
          message: `Your booking for ${event.name} is confirmed. ${tickets} ticket(s) booked.`,
          type: 'BOOKING_CONFIRMED'
        });
      } catch (notificationError) {
        console.error('Booking notification error:', notificationError);
      }

      return res.status(201).json({
        success: true,
        message: 'Tickets booked successfully',
        booking
      });
    } catch (error) {
      // Restore seats if saving the booking fails.
      await Event.updateOne(
        { _id: event._id },
        { $inc: { seatsAvailable: tickets } }
      );

      throw error;
    }
  } catch (error) {
    console.error('Booking error:', error);

    return res.status(500).json({
      success: false,
      message: 'Booking failed'
    });
  }
};


module.exports = { createEvent, getUpcomingEvents, searchEvents, updateEvent, deleteEvent, addSeats,bookTickets };
