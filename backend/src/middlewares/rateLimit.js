const rateLimit = require('express-rate-limit');

/**
 * Rate limiters sesuai CYBERSECURITY.md section 7.
 * - Global: 300 req / 15 min / IP
 * - Login: 5 req / 15 min / IP
 * - Command: 10 req / 1 min / IP
 * - Upload: 20 req / 10 min / IP
 */

const rateLimitResponse = (message) => ({
  success: false,
  message,
});

// Global limiter - semua route
const globalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 menit
  max: 300,
  standardHeaders: true,
  legacyHeaders: false,
  message: rateLimitResponse('Terlalu banyak request, coba lagi nanti'),
});

// Login limiter - ketat
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 menit
  max: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: rateLimitResponse('Terlalu banyak percobaan login, coba lagi dalam 15 menit'),
});

// Command limiter - npm install, build, dll
const commandLimiter = rateLimit({
  windowMs: 1 * 60 * 1000, // 1 menit
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: rateLimitResponse('Terlalu banyak command request, coba lagi dalam 1 menit'),
});

// Upload limiter
const uploadLimiter = rateLimit({
  windowMs: 10 * 60 * 1000, // 10 menit
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: rateLimitResponse('Terlalu banyak upload, coba lagi dalam 10 menit'),
});

module.exports = {
  globalLimiter,
  loginLimiter,
  commandLimiter,
  uploadLimiter,
};
