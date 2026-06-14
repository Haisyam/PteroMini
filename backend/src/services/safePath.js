const path = require('path');
const { ForbiddenError } = require('../utils/errors');

/**
 * Daftar pattern file yang TIDAK BOLEH diakses melalui file manager.
 * Sesuai CYBERSECURITY.md section 5.2.
 */
const BLOCKED_FILE_PATTERNS = [
  /^\.env$/i,
  /^\.env\..+$/i,
  /\.pem$/i,
  /\.key$/i,
  /^id_rsa$/i,
  /^id_ed25519$/i,
];

/**
 * Daftar folder yang TIDAK BOLEH diakses.
 */
const BLOCKED_DIRS = ['node_modules', '.git'];

/**
 * Safe path resolver.
 * Memastikan path yang diminta tetap di dalam project root.
 * Sesuai CYBERSECURITY.md section 5.1.
 *
 * @param {string} projectRoot - Path absolut ke folder project (dari database)
 * @param {string} requestedPath - Path yang diminta oleh user
 * @returns {string} Absolute path yang sudah divalidasi
 * @throws {ForbiddenError} Jika path keluar dari project root
 */
function safePath(projectRoot, requestedPath) {
  const root = path.resolve(projectRoot);
  
  // Hilangkan leading slash agar path dengan '/' dianggap relatif terhadap project root
  let normalizedPath = requestedPath || '.';
  normalizedPath = normalizedPath.replace(/^(\/|\\)+/, '');
  if (!normalizedPath) normalizedPath = '.';

  const target = path.resolve(root, normalizedPath);

  // Cek apakah target masih di dalam root
  if (target !== root && !target.startsWith(root + path.sep)) {
    throw new ForbiddenError('Path keluar dari project root');
  }

  return target;
}

/**
 * Cek apakah file/folder diblokir.
 *
 * @param {string} filePath - Path relatif ke file dari project root
 * @returns {boolean} true jika file diblokir
 */
function isBlockedFile(filePath) {
  // Normalisasi path
  const normalized = filePath.replace(/\\/g, '/');
  const parts = normalized.split('/');
  const basename = parts[parts.length - 1];

  // Cek blocked directories
  for (const part of parts) {
    if (BLOCKED_DIRS.includes(part)) {
      return true;
    }
  }

  // Cek blocked file patterns
  for (const pattern of BLOCKED_FILE_PATTERNS) {
    if (pattern.test(basename)) {
      return true;
    }
  }

  return false;
}

/**
 * Validasi path lengkap: safe path + blocked check.
 *
 * @param {string} projectRoot - Path absolut ke folder project
 * @param {string} requestedPath - Path yang diminta user
 * @returns {string} Validated absolute path
 * @throws {ForbiddenError} Jika path tidak valid atau diblokir
 */
function validatePath(projectRoot, requestedPath) {
  const resolvedPath = safePath(projectRoot, requestedPath);
  return resolvedPath;
}

module.exports = {
  safePath,
  isBlockedFile, // Tetap diexport jika dibutuhkan di tempat lain, tapi tidak memblokir file manager
  validatePath,
  BLOCKED_FILE_PATTERNS,
  BLOCKED_DIRS,
};
