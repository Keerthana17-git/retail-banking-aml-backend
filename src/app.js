require('dotenv').config();

const express = require('express');
const cors = require('cors');

const authRoutes = require('./routes/authRoutes');
const transactionRoutes = require('./routes/transactionRoutes');
const customerRoutes = require('./routes/customerRoutes');
const accountRoutes = require('./routes/accountRoutes');
const alertRoutes = require('./routes/alertRoutes');

const app = express();

// Allow requests from the React frontend
app.use(cors());

// Parse JSON request bodies
app.use(express.json());

// Health check
app.get('/health', (req, res) => {
  res.status(200).json({
    status: 'ok',
    message: 'AML Banking Backend is running'
  });
});

// API routes
app.use('/api', authRoutes);
app.use('/api', transactionRoutes);
app.use('/api', customerRoutes);
app.use('/api', accountRoutes);
app.use('/api', alertRoutes);

// Handle unknown API endpoints
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'API endpoint not found',
    errorCode: 'NOT_FOUND',
    data: null
  });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error(err);

  res.status(err.statusCode || 500).json({
    success: false,
    message: err.message || 'Internal server error',
    errorCode: err.errorCode || 'SERVER_ERROR',
    data: null
  });
});

module.exports = app;