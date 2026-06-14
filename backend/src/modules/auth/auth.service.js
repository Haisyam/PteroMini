const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const { v4: uuidv4 } = require('uuid');
const { getDb } = require('../../db/index');
const config = require('../../config/env');
const { UnauthorizedError } = require('../../utils/errors');

/**
 * Cari user berdasarkan email.
 */
function findUserByEmail(email) {
  const db = getDb();
  return db.prepare('SELECT * FROM users WHERE email = ?').get(email);
}

/**
 * Cari user berdasarkan ID (tanpa password_hash).
 */
function findUserById(id) {
  const db = getDb();
  return db.prepare('SELECT id, email, role, created_at, updated_at FROM users WHERE id = ?').get(id);
}

/**
 * Verifikasi password dengan bcrypt.
 */
async function verifyPassword(plainPassword, passwordHash) {
  return bcrypt.compare(plainPassword, passwordHash);
}

/**
 * Generate access token dan refresh token.
 */
function generateTokens(user) {
  const accessToken = jwt.sign(
    { id: user.id, email: user.email, role: user.role },
    config.JWT_ACCESS_SECRET,
    { expiresIn: config.JWT_ACCESS_EXPIRY }
  );

  const refreshToken = jwt.sign(
    { id: user.id, type: 'refresh' },
    config.JWT_REFRESH_SECRET,
    { expiresIn: config.JWT_REFRESH_EXPIRY }
  );

  return { accessToken, refreshToken };
}

/**
 * Simpan refresh token hash ke database.
 */
function storeRefreshToken(userId, refreshToken) {
  const db = getDb();
  const tokenHash = crypto.createHash('sha256').update(refreshToken).digest('hex');

  // Parse JWT untuk dapatkan expiry
  const decoded = jwt.decode(refreshToken);
  const expiresAt = new Date(decoded.exp * 1000).toISOString();

  const id = uuidv4();
  db.prepare(
    'INSERT INTO refresh_tokens (id, user_id, token_hash, expires_at) VALUES (?, ?, ?, ?)'
  ).run(id, userId, tokenHash, expiresAt);
}

/**
 * Hapus refresh token dari database (logout).
 */
function revokeRefreshToken(refreshToken) {
  const db = getDb();
  const tokenHash = crypto.createHash('sha256').update(refreshToken).digest('hex');
  db.prepare('DELETE FROM refresh_tokens WHERE token_hash = ?').run(tokenHash);
}

/**
 * Hapus semua refresh token user (force logout all).
 */
function revokeAllRefreshTokens(userId) {
  const db = getDb();
  db.prepare('DELETE FROM refresh_tokens WHERE user_id = ?').run(userId);
}

/**
 * Validasi refresh token - cek apakah ada di database dan belum expired.
 */
function validateRefreshToken(refreshToken) {
  try {
    const decoded = jwt.verify(refreshToken, config.JWT_REFRESH_SECRET);
    const db = getDb();
    const tokenHash = crypto.createHash('sha256').update(refreshToken).digest('hex');

    const stored = db.prepare(
      'SELECT * FROM refresh_tokens WHERE token_hash = ? AND user_id = ?'
    ).get(tokenHash, decoded.id);

    if (!stored) {
      throw new UnauthorizedError('Refresh token tidak valid');
    }

    return decoded;
  } catch (err) {
    if (err instanceof UnauthorizedError) throw err;
    throw new UnauthorizedError('Refresh token tidak valid atau sudah expired');
  }
}

module.exports = {
  findUserByEmail,
  findUserById,
  verifyPassword,
  generateTokens,
  storeRefreshToken,
  revokeRefreshToken,
  revokeAllRefreshTokens,
  validateRefreshToken,
};
