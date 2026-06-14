/**
 * Path validation helpers untuk frontend.
 * Mencegah path traversal sebelum dikirim ke backend.
 * Per CYBERSECURITY_Frontend.md section 7.
 */

/**
 * Cek apakah path mengandung traversal atau karakter berbahaya.
 */
export function isValidPath(filePath) {
  if (!filePath || typeof filePath !== 'string') return false;

  // Tolak path traversal
  if (filePath.includes('../') || filePath.includes('..\\')) return false;

  // Tolak absolute path
  if (filePath.startsWith('/') || /^[A-Za-z]:\\/.test(filePath)) return false;

  // Tolak null byte
  if (filePath.includes('\0')) return false;

  // Tolak karakter kontrol
  // eslint-disable-next-line no-control-regex
  if (/[\x00-\x1f\x7f]/.test(filePath)) return false;

  return true;
}

/**
 * Validasi slug project.
 */
export function isValidSlug(slug) {
  if (!slug || typeof slug !== 'string') return false;
  return /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) && slug.length >= 2 && slug.length <= 50;
}

/**
 * Sanitize nama file (hilangkan karakter berbahaya).
 */
export function sanitizeFileName(name) {
  if (!name) return '';
  return name.replace(/[^a-zA-Z0-9._-]/g, '_');
}
