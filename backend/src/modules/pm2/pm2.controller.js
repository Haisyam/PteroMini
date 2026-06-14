const pm2Service = require('../../services/pm2Service');
const logStreamer = require('../../services/logStreamer');
const projectsService = require('../projects/projects.service');
const auditService = require('../audit/audit.service');

/**
 * POST /api/v1/projects/:slug/commands/start
 * Start PM2 process.
 */
async function start(req, res, next) {
  try {
    const project = projectsService.getProjectBySlug(req.params.slug);
    const result = await pm2Service.runPm2Action('start', project.pm2_name, project.path);

    // Update status project
    projectsService.updateProjectStatus(project.id, 'running');

    // Audit log
    auditService.logAudit({
      userId: req.user.id,
      action: 'PM2_START',
      projectId: project.id,
      ip: req.ip,
      userAgent: req.get('user-agent'),
      metadata: { pm2Name: project.pm2_name },
    });

    res.json({
      success: result.exitCode === 0,
      message: result.exitCode === 0 ? 'PM2 process started' : 'Gagal start PM2 process',
      data: { stdout: result.stdout, stderr: result.stderr },
    });
  } catch (err) {
    next(err);
  }
}

/**
 * POST /api/v1/projects/:slug/commands/stop
 * Stop PM2 process.
 */
async function stop(req, res, next) {
  try {
    const project = projectsService.getProjectBySlug(req.params.slug);
    const result = await pm2Service.runPm2Action('stop', project.pm2_name);

    projectsService.updateProjectStatus(project.id, 'stopped');

    auditService.logAudit({
      userId: req.user.id,
      action: 'PM2_STOP',
      projectId: project.id,
      ip: req.ip,
      userAgent: req.get('user-agent'),
      metadata: { pm2Name: project.pm2_name },
    });

    res.json({
      success: result.exitCode === 0,
      message: result.exitCode === 0 ? 'PM2 process stopped' : 'Gagal stop PM2 process',
      data: { stdout: result.stdout, stderr: result.stderr },
    });
  } catch (err) {
    next(err);
  }
}

/**
 * POST /api/v1/projects/:slug/commands/restart
 * Restart PM2 process.
 */
async function restart(req, res, next) {
  try {
    const project = projectsService.getProjectBySlug(req.params.slug);
    const result = await pm2Service.runPm2Action('restart', project.pm2_name);

    projectsService.updateProjectStatus(project.id, 'running');

    auditService.logAudit({
      userId: req.user.id,
      action: 'PM2_RESTART',
      projectId: project.id,
      ip: req.ip,
      userAgent: req.get('user-agent'),
      metadata: { pm2Name: project.pm2_name },
    });

    res.json({
      success: result.exitCode === 0,
      message: result.exitCode === 0 ? 'PM2 process restarted' : 'Gagal restart PM2 process',
      data: { stdout: result.stdout, stderr: result.stderr },
    });
  } catch (err) {
    next(err);
  }
}

/**
 * POST /api/v1/projects/:slug/commands/delete-process
 * Delete PM2 process.
 */
async function deleteProcess(req, res, next) {
  try {
    const project = projectsService.getProjectBySlug(req.params.slug);
    const result = await pm2Service.runPm2Action('delete', project.pm2_name);

    projectsService.updateProjectStatus(project.id, 'stopped');

    auditService.logAudit({
      userId: req.user.id,
      action: 'PM2_DELETE',
      projectId: project.id,
      ip: req.ip,
      userAgent: req.get('user-agent'),
      metadata: { pm2Name: project.pm2_name },
    });

    res.json({
      success: result.exitCode === 0,
      message: result.exitCode === 0 ? 'PM2 process deleted' : 'Gagal delete PM2 process',
      data: { stdout: result.stdout, stderr: result.stderr },
    });
  } catch (err) {
    next(err);
  }
}

/**
 * GET /api/v1/pm2/processes
 * Dapatkan semua PM2 processes.
 */
async function listProcesses(req, res, next) {
  try {
    const processes = await pm2Service.getAllProcesses();
    res.json({
      success: true,
      message: 'OK',
      data: processes,
    });
  } catch (err) {
    next(err);
  }
}

/**
 * GET /api/v1/projects/:slug/pm2/status
 * Dapatkan status PM2 process project.
 */
async function getStatus(req, res, next) {
  try {
    const project = projectsService.getProjectBySlug(req.params.slug);
    const status = await pm2Service.getProcessStatus(project.pm2_name);

    res.json({
      success: true,
      message: 'OK',
      data: status || { status: 'not_running', pm2_name: project.pm2_name },
    });
  } catch (err) {
    next(err);
  }
}

/**
 * GET /api/v1/projects/:slug/pm2/logs
 * Dapatkan PM2 logs project.
 * Query param: ?lines=100&stream=false
 */
async function getLogs(req, res, next) {
  try {
    const project = projectsService.getProjectBySlug(req.params.slug);

    // Jika stream=true, gunakan SSE
    if (req.query.stream === 'true') {
      logStreamer.createLogStream(res, project.pm2_name);
      return;
    }

    const lines = parseInt(req.query.lines, 10) || 100;
    const result = await pm2Service.getProcessLogs(project.pm2_name, Math.min(lines, 500));

    res.json({
      success: true,
      message: 'OK',
      data: {
        pm2Name: project.pm2_name,
        logs: result.logs,
      },
    });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  start,
  stop,
  restart,
  deleteProcess,
  listProcesses,
  getStatus,
  getLogs,
};
