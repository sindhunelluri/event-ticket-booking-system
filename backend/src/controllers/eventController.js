
const Event = require('../models/Event');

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

module.exports = { createEvent };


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

module.exports = { createEvent, getUpcomingEvents };
