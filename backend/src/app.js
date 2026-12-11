
const express = require('express');
const app = express();

const authRoutes = require('./routes/authRoutes');
const authMiddleware = require('./middleware/authMiddleware');

app.use(express.json());

// Authentication routes
app.use('/api/auth', authRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Event Ticket Booking API is running'
  });
});

// Temporary protected route for testing JWT middleware
app.get('/api/test/protected', authMiddleware, (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Access granted',
    user: req.user
  });
});

module.exports = app;
