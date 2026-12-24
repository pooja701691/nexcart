const express = require('express');
const helmet = require('helmet');
const morgan = require('morgan');
const config = require('./config/env');
const warehouseRoutes = require('./routes/warehouse.routes');
const { notFoundHandler, errorHandler } = require('./middlewares/error.middleware');
const { sendSuccess } = require('./utils/response');

const app = express();
app.set('trust proxy', 1);
app.use(helmet());
app.use(morgan(config.isProduction ? 'combined' : 'dev'));
app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ extended: false, limit: '10kb' }));

app.get('/health', (req, res) => sendSuccess(res, 200, 'Warehouse Service is healthy.', {
  service: 'warehouse-service',
  status: 'UP',
  timestamp: new Date().toISOString(),
}));

app.use('/api/warehouses', warehouseRoutes);
app.use(notFoundHandler);
app.use(errorHandler);

module.exports = app;
