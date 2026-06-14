const { Router } = require('express');
const pm2Controller = require('./pm2.controller');
const auth = require('../../middlewares/auth');
const validate = require('../../middlewares/validate');
const { commandLimiter } = require('../../middlewares/rateLimit');
const { slugParam } = require('../projects/projects.schema');

const router = Router();

// Semua routes protected
router.use(auth);

// GET /api/v1/pm2/processes - Global PM2 process list
router.get('/pm2/processes', pm2Controller.listProcesses);

// PM2 actions per project - rate limited
router.post(
  '/projects/:slug/commands/start',
  validate({ params: slugParam }),
  commandLimiter,
  pm2Controller.start
);

router.post(
  '/projects/:slug/commands/stop',
  validate({ params: slugParam }),
  commandLimiter,
  pm2Controller.stop
);

router.post(
  '/projects/:slug/commands/restart',
  validate({ params: slugParam }),
  commandLimiter,
  pm2Controller.restart
);

router.post(
  '/projects/:slug/commands/delete-process',
  validate({ params: slugParam }),
  commandLimiter,
  pm2Controller.deleteProcess
);

// PM2 status dan logs per project
router.get(
  '/projects/:slug/pm2/status',
  validate({ params: slugParam }),
  pm2Controller.getStatus
);

router.get(
  '/projects/:slug/pm2/logs',
  validate({ params: slugParam }),
  pm2Controller.getLogs
);

module.exports = router;
