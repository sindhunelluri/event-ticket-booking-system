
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

    await event.save();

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

module.exports = { createEvent, getUpcomingEvents, searchEvents, updateEvent, deleteEvent, addSeats };
