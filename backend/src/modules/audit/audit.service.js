const { v4: uuidv4 } = require('uuid');
const { getDb } = require('../../db/index');

/**
 * Catat audit log.
 * Tidak boleh menyimpan password, token, atau secret.
 *
 * @param {Object} params
 * @param {string|null} params.userId
 * @param {string} params.action
 * @param {string|null} [params.projectId]
 * @param {string|null} [params.ip]
 * @param {string|null} [params.userAgent]
 * @param {Object} [params.metadata]
 */
function logAudit({ userId = null, action, projectId = null, ip = null, userAgent = null, metadata = {} }) {
  try {
    const db = getDb();
    const id = uuidv4();

    // Sanitize metadata - hapus field sensitif
    const sanitizedMetadata = { ...metadata };
    delete sanitizedMetadata.password;
    delete sanitizedMetadata.token;
    delete sanitizedMetadata.accessToken;
    delete sanitizedMetadata.refreshToken;
    delete sanitizedMetadata.secret;
    delete sanitizedMetadata.password_hash;

    db.prepare(
      'INSERT INTO audit_logs (id, user_id, action, project_id, ip, user_agent, metadata) VALUES (?, ?, ?, ?, ?, ?, ?)'
    ).run(id, userId, action, projectId, ip, userAgent, JSON.stringify(sanitizedMetadata));
  } catch (err) {
    // Audit log gagal tidak boleh mengganggu flow utama
    // Hanya log ke console/pino
    const logger = require('../../utils/logger');
    logger.error({ err, action }, 'Failed to write audit log');
  }
}

/**
 * Ambil audit logs dengan pagination dan filter.
 *
 * @param {Object} params
 * @param {number} [params.page=1]
 * @param {number} [params.limit=50]
 * @param {string} [params.action]
 * @param {string} [params.userId]
 * @param {string} [params.projectId]
 */
function getAuditLogs({ page = 1, limit = 50, action, userId, projectId } = {}) {
  const db = getDb();
  const conditions = [];
  const params = [];

  if (action) {
    conditions.push('action = ?');
    params.push(action);
  }
  if (userId) {
    conditions.push('user_id = ?');
    params.push(userId);
  }
  if (projectId) {
    conditions.push('project_id = ?');
    params.push(projectId);
  }

  const where = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
  const offset = (page - 1) * limit;

  const total = db.prepare(`SELECT COUNT(*) as count FROM audit_logs ${where}`).get(...params).count;
  const logs = db.prepare(
    `SELECT * FROM audit_logs ${where} ORDER BY created_at DESC LIMIT ? OFFSET ?`
  ).all(...params, limit, offset);

  // Parse metadata JSON
  const parsed = logs.map((log) => ({
    ...log,
    metadata: JSON.parse(log.metadata || '{}'),
  }));

  return {
    logs: parsed,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
}

module.exports = {
  logAudit,
  getAuditLogs,
};
