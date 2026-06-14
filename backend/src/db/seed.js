const bcrypt = require('bcrypt');
const { v4: uuidv4 } = require('uuid');
const { getDb, closeDb } = require('./index');
const { migrate } = require('./migrate');
const config = require('../config/env');
const logger = require('../utils/logger');

/**
 * Seed admin user pertama dari environment variables.
 * Jika admin sudah ada (email sama), skip.
 */
async function seed() {
  // Jalankan migration dulu
  migrate();

  const db = getDb();

  try {
    const email = config.ADMIN_EMAIL;
    const password = config.ADMIN_PASSWORD;

    // Cek apakah admin sudah ada
    const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(email);
    if (existing) {
      logger.info(`Admin user "${email}" sudah ada, skip seeding`);
      return;
    }

    // Hash password
    const saltRounds = 12;
    const passwordHash = await bcrypt.hash(password, saltRounds);

    // Insert admin
    const id = uuidv4();
    db.prepare(
      'INSERT INTO users (id, email, password_hash, role) VALUES (?, ?, ?, ?)'
    ).run(id, email, passwordHash, 'admin');

    logger.info(`✅ Admin user "${email}" created successfully`);
  } catch (err) {
    logger.error({ err }, '❌ Seeding failed');
    throw err;
  } finally {
    closeDb();
  }
}

// Jalankan langsung jika dipanggil dari CLI
if (require.main === module) {
  seed().catch(() => process.exit(1));
}

module.exports = { seed };
