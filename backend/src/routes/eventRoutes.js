const express = require('express');
const { createEvent } = require('../controllers/eventController');
const authMiddleware = require('../middleware/authMiddleware');
const adminMiddleware = require('../middleware/adminMiddleware');

const router = express.Router();

// Only authenticated admins can create events
router.post('/', authMiddleware, adminMiddleware, createEvent);

module.exports = router;
