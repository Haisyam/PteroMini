const { Router } = require('express');
const auditController = require('./audit.controller');
const auth = require('../../middlewares/auth');

const router = Router();

// GET /api/v1/audit - List audit logs (protected)
router.get('/', auth, auditController.listAuditLogs);

module.exports = router;
