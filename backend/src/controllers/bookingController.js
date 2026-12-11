const Booking = require('../models/Booking');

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

module.exports = {
  getMyBookings
};
