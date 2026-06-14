const commandRunner = require('../../services/commandRunner');
const commandsService = require('./commands.service');
const projectsService = require('../projects/projects.service');
const auditService = require('../audit/audit.service');
const { AppError } = require('../../utils/errors');

/**
 * POST /api/v1/projects/:slug/commands/install
 */
async function install(req, res, next) {
  try {
    await executeCommand('install', req, res);
  } catch (err) {
    next(err);
  }
}

/**
 * POST /api/v1/projects/:slug/commands/build
 */
async function build(req, res, next) {
  try {
    await executeCommand('build', req, res);
  } catch (err) {
    next(err);
  }
}

/**
 * Helper: menjalankan command dari whitelist.
 */
async function executeCommand(commandKey, req, res) {
  // Validasi command key
  if (!commandRunner.isValidCommand(commandKey)) {
    throw new AppError(`Command "${commandKey}" tidak diizinkan`, 400);
  }

  const project = projectsService.getProjectBySlug(req.params.slug);

  // Buat record command run
  const runId = commandsService.createCommandRun(project.id, commandKey);

  // Audit log
  const auditAction = commandKey === 'install' ? 'COMMAND_INSTALL_STARTED' : 'COMMAND_BUILD_STARTED';
  auditService.logAudit({
    userId: req.user.id,
    action: auditAction,
    projectId: project.id,
    ip: req.ip,
    userAgent: req.get('user-agent'),
    metadata: { commandKey, runId },
  });

  // Jalankan command
  const result = await commandRunner.runCommand(commandKey, project.path);

  // Update record
  commandsService.finishCommandRun(runId, {
    status: result.status,
    stdout: result.stdout,
    stderr: result.stderr,
    exitCode: result.exitCode,
  });

  const statusCode = result.status === 'success' ? 200 : 422;

  res.status(statusCode).json({
    success: result.status === 'success',
    message: `Command ${commandKey} ${result.status}`,
    data: {
      runId,
      command: commandKey,
      status: result.status,
      exitCode: result.exitCode,
      stdout: result.stdout,
      stderr: result.stderr,
    },
  });
}

module.exports = {
  install,
  build,
};
