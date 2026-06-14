const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const config = require('./config/env');
const logger = require('./utils/logger');
const { globalLimiter } = require('./middlewares/rateLimit');
const errorHandler = require('./middlewares/errorHandler');

const app = express();

// === Security Middleware ===

// Helmet - security headers
app.use(helmet());

// CORS - hanya mengizinkan FRONTEND_ORIGIN, bukan wildcard
app.use(cors({
  origin: config.FRONTEND_ORIGIN,
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));

// Body parser dengan size limit
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: false, limit: '1mb' }));

// Global rate limiter
app.use(globalLimiter);

// Request logging
app.use((req, _res, next) => {
  logger.info({ method: req.method, url: req.originalUrl, ip: req.ip }, 'Incoming request');
  next();
});

// === Health Check ===
app.get('/health', (_req, res) => {
  res.json({
    success: true,
    message: 'OK',
    data: {
      status: 'healthy',
      uptime: process.uptime(),
      timestamp: new Date().toISOString(),
    },
  });
});

// === API Routes ===
const authRoutes = require('./modules/auth/auth.routes');
const projectsRoutes = require('./modules/projects/projects.routes');
const filesRoutes = require('./modules/files/files.routes');
const commandsRoutes = require('./modules/commands/commands.routes');
const pm2Routes = require('./modules/pm2/pm2.routes');
const auditRoutes = require('./modules/audit/audit.routes');
const notificationsRoutes = require('./modules/notifications/notifications.routes');

app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/projects', projectsRoutes);
app.use('/api/v1', filesRoutes);
app.use('/api/v1', commandsRoutes);
app.use('/api/v1', pm2Routes);
app.use('/api/v1/audit', auditRoutes);
app.use('/api/v1/notifications', notificationsRoutes);

// === 404 Handler ===
app.use((_req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route not found',
  });
});

// === Global Error Handler ===
app.use(errorHandler);

module.exports = app;
