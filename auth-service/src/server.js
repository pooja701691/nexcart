const config = require('./config/env');
const prisma = require('./config/prisma');
const app = require('./app');

let server;

const startServer = async () => {
  try {
    await prisma.$connect();
    console.log('✅ Connected to PostgreSQL database (blinkit_auth)');

    server = app.listen(config.PORT, () => {
      console.log(
        `🚀 Auth Service running on http://localhost:${config.PORT} [${config.NODE_ENV}]`
      );
    });
  } catch (error) {
    console.error('❌ Failed to start Auth Service:', error);
    await prisma.$disconnect();
    process.exit(1);
  }
};

const shutdown = async (signal) => {
  console.log(`\n${signal} received. Shutting down Auth Service gracefully...`);

  const closeDatabase = async () => {
    await prisma.$disconnect();
    console.log('✅ Database connection closed.');
  };

  if (server) {
    server.close(async () => {
      await closeDatabase();
      process.exit(0);
    });

    // Force exit if connections hang longer than 10 seconds
    setTimeout(() => {
      console.error('⚠️ Forced shutdown after timeout.');
      process.exit(1);
    }, 10000).unref();
  } else {
    await closeDatabase();
    process.exit(0);
  }
};

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));

process.on('unhandledRejection', (reason) => {
  console.error('❌ Unhandled Promise Rejection:', reason);
  shutdown('unhandledRejection');
});

process.on('uncaughtException', (error) => {
  console.error('❌ Uncaught Exception:', error);
  shutdown('uncaughtException');
});

startServer();
