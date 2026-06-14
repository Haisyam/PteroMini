const { z } = require('zod');
const path = require('path');
const fs = require('fs');

// Coba load .env file secara manual (tanpa dotenv dependency)
const envPath = path.resolve(__dirname, '../../.env');
if (fs.existsSync(envPath)) {
  const envContent = fs.readFileSync(envPath, 'utf-8');
  for (const line of envContent.split('\n')) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eqIndex = trimmed.indexOf('=');
    if (eqIndex === -1) continue;
    const key = trimmed.slice(0, eqIndex).trim();
    const value = trimmed.slice(eqIndex + 1).trim();
    if (!process.env[key]) {
      process.env[key] = value;
    }
  }
}

// Schema validasi environment variables
const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  PORT: z.coerce.number().int().min(1).max(65535).default(5000),
  HOST: z.string().default('127.0.0.1'),

  FRONTEND_ORIGIN: z.string().url().default('http://localhost:3000'),

  JWT_ACCESS_SECRET: z.string().min(32, 'JWT_ACCESS_SECRET minimal 32 karakter'),
  JWT_REFRESH_SECRET: z.string().min(32, 'JWT_REFRESH_SECRET minimal 32 karakter'),
  JWT_ACCESS_EXPIRY: z.string().default('15m'),
  JWT_REFRESH_EXPIRY: z.string().default('7d'),

  DB_PATH: z.string().default('./data/runner.db'),

  PROJECTS_ROOT: z.string().default('./projects'),

  ADMIN_EMAIL: z.string().email().default('admin@runner.local'),
  ADMIN_PASSWORD: z.string().min(8).default('changeme123!'),

  COMMAND_TIMEOUT_MS: z.coerce.number().int().min(5000).default(300000),
  MAX_UPLOAD_SIZE: z.coerce.number().int().min(1024).default(10485760),

  LOG_LEVEL: z.enum(['fatal', 'error', 'warn', 'info', 'debug', 'trace', 'silent']).default('info'),
});

let config;
try {
  config = envSchema.parse(process.env);
} catch (err) {
  console.error('❌ Invalid environment variables:');
  if (err instanceof z.ZodError) {
    for (const issue of err.issues) {
      console.error(`   ${issue.path.join('.')}: ${issue.message}`);
    }
  }
  process.exit(1);
}

module.exports = config;
