const { v4: uuidv4 } = require('uuid');
const { getDb } = require('../../db/index');
const logger = require('../../utils/logger');

/**
 * Tambah notifikasi baru.
 */
function addNotification(type, title, message) {
  try {
    const db = getDb();
    const id = uuidv4();
    
    db.prepare(
      'INSERT INTO notifications (id, type, title, message, is_read) VALUES (?, ?, ?, ?, 0)'
    ).run(id, type, title, message);
    
    // Hapus notifikasi lama jika lebih dari 100 untuk menghemat DB
    db.prepare(`
      DELETE FROM notifications 
      WHERE id NOT IN (
        SELECT id FROM notifications ORDER BY created_at DESC LIMIT 100
      )
    `).run();
    
  } catch (err) {
    logger.error({ err, type, title }, 'Failed to write notification');
  }
}

/**
 * Dapatkan daftar notifikasi (50 terbaru).
 */
function getNotifications() {
  const db = getDb();
  return db.prepare('SELECT * FROM notifications ORDER BY created_at DESC LIMIT 50').all();
}

/**
 * Dapatkan jumlah notifikasi yang belum dibaca.
 */
function getUnreadCount() {
  const db = getDb();
  return db.prepare('SELECT COUNT(*) as count FROM notifications WHERE is_read = 0').get().count;
}

/**
 * Tandai satu notifikasi sudah dibaca.
 */
function markAsRead(id) {
  const db = getDb();
  db.prepare('UPDATE notifications SET is_read = 1 WHERE id = ?').run(id);
}

/**
 * Tandai semua notifikasi sudah dibaca.
 */
function markAllAsRead() {
  const db = getDb();
  db.prepare('UPDATE notifications SET is_read = 1 WHERE is_read = 0').run();
}

/**
 * Hapus semua notifikasi.
 */
function clearAll() {
  const db = getDb();
  db.prepare('DELETE FROM notifications').run();
}

/**
 * Cek status apakah monitor PM2 aktif.
 */
function isMonitorEnabled() {
  try {
    const db = getDb();
    const row = db.prepare('SELECT value FROM settings WHERE key = ?').get('pm2_monitor_enabled');
    return row ? row.value === 'true' : false;
  } catch (err) {
    return false; // default false
  }
}

/**
 * Toggle status monitor PM2.
 */
function toggleMonitor(enabled) {
  const db = getDb();
  db.prepare(`
    INSERT INTO settings (key, value, updated_at) 
    VALUES ('pm2_monitor_enabled', ?, datetime('now'))
    ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at
  `).run(enabled ? 'true' : 'false');
  return enabled;
}

module.exports = {
  addNotification,
  getNotifications,
  getUnreadCount,
  markAsRead,
  markAllAsRead,
  clearAll,
  isMonitorEnabled,
  toggleMonitor,
};
