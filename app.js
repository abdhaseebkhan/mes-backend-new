
// app.js
const express = require('express');
const app = express();
const connectDB = require('./config/db');
const cors = require('cors');
const morgan = require('morgan');
const path = require('path');

// Middleware
app.use(express.json());
app.use(cors());
app.use(morgan('dev'));

// Connect DB
connectDB();

// Importing Routes
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/lms', require('./routes/lmsRoutes'));
app.use('/api/announcements', require('./routes/announcementRoutes'));
app.use('/api/StudentLife', require('./routes/StudentLifeRoutes'));
app.use('/api/contact', require('./routes/ContactRoutes'));
app.use('/uploads', express.static(path.join(__dirname, 'uploads'))); // serve images
app.use('/api/donors', require('./routes/donorRoutes'));
app.use((req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

module.exports = app;
