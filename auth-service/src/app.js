const express = require('express');
const helmet = require('helmet');
const morgan = require('morgan');
const cors = require('cors');
const config = require('./config/env');
const authRoutes = require('./routes/auth.routes');
const { notFoundHandler, errorHandler } = require('./middlewares/error.middleware');
const { sendSuccess } = require('./utils/response');

const app = express();

// Trust the first proxy hop (e.g., API Gateway / Nginx) so rate limiting uses the real client IP
app.set('trust proxy', 1);

// Security HTTP headers
app.use(helmet());

// CORS configuration compatible with API Gateway and frontend clients
app.use(
  cors({
    origin: (origin, callback) => {
      // Allow non-browser clients (Postman, curl, internal microservice calls)
      if (!origin) return callback(null, true);
      if (config.corsOrigins.includes(origin)) return callback(null, true);
      return callback(null, false);
    },
    credentials: true,
    methods: ['GET', 'POST', 'PATCH', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
);

// HTTP request logging
app.use(morgan(config.isProduction ? 'combined' : 'dev'));

// Body parsers with payload size limit
app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ extended: false, limit: '10kb' }));

// Health check endpoint for API Gateway / load balancers
app.get('/health', (req, res) => {
  return sendSuccess(res, 200, 'Auth Service is healthy.', {
    service: 'auth-service',
    status: 'UP',
    timestamp: new Date().toISOString(),
  });
});

// Auth Service API routes
app.use('/api/auth', authRoutes);

// 404 & Centralized Error Handler
app.use(notFoundHandler);
app.use(errorHandler);

module.exports = app;
