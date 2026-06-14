const Database = require('better-sqlite3');
const path = require('path');
const fs = require('fs');
const PATHS = require('../config/paths');
const logger = require('../utils/logger');

let db;

/**
 * Pastikan folder data dan projects ada.
 */
function ensureDirectories() {
  const dirs = [PATHS.DATA_DIR, PATHS.PROJECTS_ROOT];
  for (const dir of dirs) {
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
      logger.info(`Created directory: ${dir}`);
    }
  }
}

/**
 * Dapatkan instance database (singleton).
 * WAL mode untuk performance, foreign keys enabled.
 */
function getDb() {
  if (!db) {
    ensureDirectories();
    db = new Database(PATHS.DB_PATH);
    db.pragma('journal_mode = WAL');
    db.pragma('foreign_keys = ON');

    // Auto-migrate: Eksekusi schema.sql setiap kali koneksi dibuka
    const schemaPath = path.join(__dirname, 'schema.sql');
    if (fs.existsSync(schemaPath)) {
      const schemaSql = fs.readFileSync(schemaPath, 'utf8');
      db.exec(schemaSql);
      logger.info('Database schema verified/updated');
    }

    logger.info(`Database connected: ${PATHS.DB_PATH}`);
  }
  return db;
}

/**
 * Tutup koneksi database.
 */
function closeDb() {
  if (db) {
    db.close();
    db = undefined;
    logger.info('Database connection closed');
  }
}

module.exports = {
  getDb,
  closeDb,
  ensureDirectories,
};
