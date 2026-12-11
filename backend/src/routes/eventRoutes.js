const express = require('express');
const { createEvent, getUpcomingEvents, searchEvents } = require('../controllers/eventController');
const authMiddleware = require('../middleware/authMiddleware');
const adminMiddleware = require('../middleware/adminMiddleware');

const router = express.Router();

// Only authenticated admins can create events
router.post('/', authMiddleware, adminMiddleware, createEvent);

// Get upcoming events
router.get('/', getUpcomingEvents);

// Search events
router.get('/search', searchEvents);

module.exports = router;
