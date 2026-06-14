const pino = require('pino');
const config = require('../config/env');

const logger = pino({
  level: config.LOG_LEVEL,
  // Pretty print hanya di development
  ...(config.NODE_ENV === 'development' && {
    transport: {
      target: 'pino-pretty',
      options: {
        colorize: true,
        translateTime: 'SYS:yyyy-mm-dd HH:MM:ss',
        ignore: 'pid,hostname',
      },
    },
  }),
});

module.exports = logger;
