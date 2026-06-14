const { spawn } = require('child_process');
const path = require('path');
const logger = require('../utils/logger');
const { AppError } = require('../utils/errors');

/**
 * Whitelist PM2 actions.
 * Sesuai CYBERSECURITY.md section 4.
 */
const PM2_ACTIONS = {
  start: (pm2Name, projectPath) => ({
    args: ['start', path.join(projectPath, 'ecosystem.config.js'), '--only', pm2Name],
  }),
  stop: (pm2Name) => ({
    args: ['stop', pm2Name],
  }),
  restart: (pm2Name) => ({
    args: ['restart', pm2Name],
  }),
  delete: (pm2Name) => ({
    args: ['delete', pm2Name],
  }),
  status: (pm2Name) => ({
    args: ['jlist'],
  }),
  list: () => ({
    args: ['jlist'],
  }),
};

/**
 * Jalankan PM2 command.
 *
 * @param {string} action - Action dari PM2_ACTIONS
 * @param {string} pm2Name - Nama process PM2
 * @param {string} [projectPath] - Path project (untuk start)
 * @returns {Promise<{stdout: string, stderr: string, exitCode: number}>}
 */
function runPm2Action(action, pm2Name, projectPath) {
  return new Promise((resolve, reject) => {
    if (!PM2_ACTIONS[action]) {
      return reject(new AppError(`PM2 action "${action}" tidak diizinkan`, 400));
    }

    const config = PM2_ACTIONS[action](pm2Name, projectPath);

    logger.info({ action, pm2Name }, `Running PM2: pm2 ${config.args.join(' ')}`);

    let stdout = '';
    let stderr = '';

    // Spawn tanpa shell: true
    const child = spawn('pm2', config.args, {
      shell: false,
      timeout: 30000, // 30 detik timeout untuk PM2 commands
      env: {
        ...process.env,
        // Hapus sensitive env
        JWT_ACCESS_SECRET: undefined,
        JWT_REFRESH_SECRET: undefined,
        ADMIN_PASSWORD: undefined,
      },
    });

    child.stdout.on('data', (data) => {
      stdout += data.toString();
    });

    child.stderr.on('data', (data) => {
      stderr += data.toString();
    });

    child.on('error', (err) => {
      logger.error({ err, action, pm2Name }, 'PM2 command error');
      reject(new AppError(`Gagal menjalankan PM2: ${err.message}`, 500));
    });

    child.on('close', (code) => {
      resolve({ stdout, stderr, exitCode: code });
    });
  });
}

/**
 * Dapatkan status process PM2 tertentu.
 */
async function getProcessStatus(pm2Name) {
  const result = await runPm2Action('status', pm2Name);

  if (result.exitCode !== 0) {
    return null;
  }

  try {
    const processes = JSON.parse(result.stdout);
    return processes.find((p) => p.name === pm2Name) || null;
  } catch {
    return null;
  }
}

/**
 * Dapatkan semua PM2 processes.
 */
async function getAllProcesses() {
  const result = await runPm2Action('list');

  if (result.exitCode !== 0) {
    throw new AppError('Gagal mendapatkan daftar PM2 processes', 500);
  }

  try {
    return JSON.parse(result.stdout);
  } catch {
    return [];
  }
}

/**
 * Dapatkan log PM2 untuk process tertentu.
 * Membaca dari file log PM2 default.
 */
async function getProcessLogs(pm2Name, lines = 100) {
  return new Promise((resolve, reject) => {
    let stdout = '';
    let stderr = '';

    const child = spawn('pm2', ['logs', pm2Name, '--lines', String(lines), '--nostream'], {
      shell: false,
      timeout: 10000,
    });

    child.stdout.on('data', (data) => {
      stdout += data.toString();
    });

    child.stderr.on('data', (data) => {
      stderr += data.toString();
    });

    child.on('error', (err) => {
      reject(new AppError(`Gagal membaca PM2 logs: ${err.message}`, 500));
    });

    child.on('close', (code) => {
      resolve({
        logs: stdout + stderr,
        exitCode: code,
      });
    });
  });
}

module.exports = {
  runPm2Action,
  getProcessStatus,
  getAllProcesses,
  getProcessLogs,
  PM2_ACTIONS,
};
