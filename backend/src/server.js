const config = require('./config/env');
const logger = require('./utils/logger');
const { ensureDirectories } = require('./db/index');
const app = require('./app');
const { startMonitor, stopMonitor } = require('./workers/pm2Monitor');

// Pastikan folder data dan projects ada
ensureDirectories();

const server = app.listen(config.PORT, config.HOST, () => {
  logger.info(`🚀 Runner PM2 Backend running on http://${config.HOST}:${config.PORT}`);
  logger.info(`   Environment: ${config.NODE_ENV}`);
  
  // Mulai background worker untuk notifikasi
  startMonitor(30000); // 30 detik
});

// Graceful shutdown
const shutdown = (signal) => {
  logger.info(`${signal} received. Shutting down gracefully...`);
  stopMonitor();
  server.close(() => {
    logger.info('Server closed');
    process.exit(0);
  });

  // Force shutdown setelah 10 detik
  setTimeout(() => {
    logger.error('Forced shutdown after timeout');
    process.exit(1);
  }, 10000);
};

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));
