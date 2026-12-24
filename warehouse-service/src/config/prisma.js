const { PrismaClient } = require('@prisma/client');
const config = require('./env');

module.exports = new PrismaClient({
  log: config.isProduction ? ['error', 'warn'] : ['warn', 'error'],
});
