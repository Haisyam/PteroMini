const fs = require('fs');
const path = require('path');
const { getDb, closeDb } = require('./index');
const logger = require('../utils/logger');

/**
 * Jalankan migration dari schema.sql.
 * Idempotent karena menggunakan CREATE TABLE IF NOT EXISTS.
 */
function migrate() {
  const schemaPath = path.resolve(__dirname, 'schema.sql');
  const schema = fs.readFileSync(schemaPath, 'utf-8');
  const db = getDb();

  try {
    db.exec(schema);
    logger.info('✅ Database migration completed successfully');
  } catch (err) {
    logger.error({ err }, '❌ Database migration failed');
    throw err;
  } finally {
    closeDb();
  }
}

// Jalankan langsung jika dipanggil dari CLI
if (require.main === module) {
  migrate();
}

module.exports = { migrate };
