const express = require('express');

const { getMyBookings, cancelBooking,updateBooking } = require('../controllers/bookingController');
const authMiddleware = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/me', authMiddleware, getMyBookings);
router.post('/:id/cancel', authMiddleware, cancelBooking);
router.put('/:id', authMiddleware, updateBooking);
module.exports = router;
