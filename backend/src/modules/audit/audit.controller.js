const auditService = require('./audit.service');

/**
 * GET /api/v1/audit
 * Ambil audit logs dengan pagination dan filter.
 */
function listAuditLogs(req, res, next) {
  try {
    const { page = 1, limit = 50, action, userId, projectId } = req.query;

    const result = auditService.getAuditLogs({
      page: parseInt(page, 10) || 1,
      limit: Math.min(parseInt(limit, 10) || 50, 100), // Max 100 per page
      action,
      userId,
      projectId,
    });

    res.json({
      success: true,
      message: 'OK',
      data: result,
    });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  listAuditLogs,
};
