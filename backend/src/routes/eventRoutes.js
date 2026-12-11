const express = require('express');
const { createEvent, getUpcomingEvents, searchEvents, updateEvent,deleteEvent,addSeats,bookTickets } = require('../controllers/eventController');
const authMiddleware = require('../middleware/authMiddleware');
const adminMiddleware = require('../middleware/adminMiddleware');

const router = express.Router();

// Only authenticated admins can create events
router.post('/', authMiddleware, adminMiddleware, createEvent);

// Get upcoming events
router.get('/', getUpcomingEvents);

// Update an existing event
router.put('/:id', authMiddleware, adminMiddleware, updateEvent);

// Admin-only route to delete an event
router.delete('/:id', authMiddleware, adminMiddleware, deleteEvent);

// Search events
router.get('/search', searchEvents);

// Admin-only route to add seats to an event
router.post('/:id/add-seats', authMiddleware, adminMiddleware, addSeats);

// Route to book tickets for an event
router.post('/:id/book', authMiddleware, bookTickets);

module.exports = router;
