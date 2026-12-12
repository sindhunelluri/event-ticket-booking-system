
const express = require('express');

const app = require('./backend/src/app');
const connectDB = require('./backend/src/config/db');

const vercelApp = express();

// Connect to MongoDB before handling API requests
vercelApp.use(async (req, res, next) => {
  try {
    await connectDB();
    next();
  } catch (error) {
    console.error('Database connection failed:', error.message);

    res.status(500).json({
      success: false,
      message: 'Database connection failed'
    });
  }
});

// Forward requests to the existing Express application
vercelApp.use(app);

module.exports = vercelApp;
