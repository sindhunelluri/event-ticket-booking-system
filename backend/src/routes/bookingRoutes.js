const express = require('express');

const { getMyBookings, cancelBooking } = require('../controllers/bookingController');
const authMiddleware = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/me', authMiddleware, getMyBookings);
router.post('/:id/cancel', authMiddleware, cancelBooking);

module.exports = router;
