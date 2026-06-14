const { Router } = require('express');
const commandsController = require('./commands.controller');
const auth = require('../../middlewares/auth');
const validate = require('../../middlewares/validate');
const { commandLimiter } = require('../../middlewares/rateLimit');
const { slugParam } = require('../projects/projects.schema');

const router = Router();

// Semua command routes protected + rate limited
router.use('/projects/:slug/commands', auth, validate({ params: slugParam }), commandLimiter);

// POST /api/v1/projects/:slug/commands/install
router.post('/projects/:slug/commands/install', commandsController.install);

// POST /api/v1/projects/:slug/commands/build
router.post('/projects/:slug/commands/build', commandsController.build);

module.exports = router;
