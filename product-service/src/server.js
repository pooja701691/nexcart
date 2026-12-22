const config = require('./config/env');
const prisma = require('./config/prisma');
const app = require('./app');

let server;
const start = async () => {
  await prisma.$connect();
  console.log('Connected to PostgreSQL database (blinkit_product)');
  server = app.listen(config.PORT, () => {
    console.log(`Product Service running on http://localhost:${config.PORT}`);
  });
};

const shutdown = async (signal) => {
  console.log(`${signal} received. Shutting down Product Service.`);
  if (server) {
    server.close(async () => {
      await prisma.$disconnect();
      process.exit(0);
    });
  } else {
    await prisma.$disconnect();
    process.exit(0);
  }
};

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));

start().catch(async (error) => {
  console.error('Failed to start Product Service:', error);
  await prisma.$disconnect();
  process.exit(1);
});
