const { spawn } = require('child_process');
const config = require('../config/env');
const logger = require('../utils/logger');
const { AppError } = require('../utils/errors');

/**
 * Whitelist command yang diizinkan.
 * TIDAK boleh menjalankan command dari user input.
 * Sesuai CYBERSECURITY.md section 4.
 */
const ALLOWED_COMMANDS = {
  install: { bin: 'npm', args: ['install'] },
  build: { bin: 'npm', args: ['run', 'build'] },
};

/**
 * Jalankan command dari whitelist.
 * Menggunakan child_process.spawn dengan shell: false.
 *
 * @param {string} commandKey - Key dari ALLOWED_COMMANDS (install/build)
 * @param {string} projectPath - CWD untuk command
 * @param {Function} onUpdate - Callback untuk update progress (stdout, stderr, status)
 * @returns {Promise<{exitCode: number, stdout: string, stderr: string, status: string}>}
 */
function runCommand(commandKey, projectPath, onUpdate) {
  return new Promise((resolve, reject) => {
    const command = ALLOWED_COMMANDS[commandKey];
    if (!command) {
      return reject(new AppError(`Command "${commandKey}" tidak diizinkan`, 400));
    }

    let stdout = '';
    let stderr = '';
    let timedOut = false;

    logger.info({ commandKey, projectPath }, `Running command: ${command.bin} ${command.args.join(' ')}`);

    // Spawn tanpa shell: true - keamanan utama
    const child = spawn(command.bin, command.args, {
      cwd: projectPath,
      shell: false,
      timeout: config.COMMAND_TIMEOUT_MS,
      env: {
        ...process.env,
        NODE_ENV: 'production',
        // Hapus sensitive env dari child process
        JWT_ACCESS_SECRET: undefined,
        JWT_REFRESH_SECRET: undefined,
        ADMIN_PASSWORD: undefined,
      },
    });

    child.stdout.on('data', (data) => {
      const chunk = data.toString();
      stdout += chunk;
      if (onUpdate) onUpdate({ type: 'stdout', data: chunk });
    });

    child.stderr.on('data', (data) => {
      const chunk = data.toString();
      stderr += chunk;
      if (onUpdate) onUpdate({ type: 'stderr', data: chunk });
    });

    child.on('error', (err) => {
      logger.error({ err, commandKey }, 'Command spawn error');
      reject(new AppError(`Gagal menjalankan command: ${err.message}`, 500));
    });

    child.on('close', (code, signal) => {
      if (signal === 'SIGTERM') {
        timedOut = true;
      }

      const status = timedOut ? 'timeout' : (code === 0 ? 'success' : 'failed');

      logger.info({ commandKey, code, signal, status }, 'Command finished');

      resolve({
        exitCode: code,
        stdout: stdout.slice(-50000), // Batasi output max ~50KB
        stderr: stderr.slice(-50000),
        status,
      });
    });
  });
}

/**
 * Validasi apakah command key ada di whitelist.
 */
function isValidCommand(commandKey) {
  return commandKey in ALLOWED_COMMANDS;
}

/**
 * Dapatkan daftar command yang diizinkan.
 */
function getAllowedCommands() {
  return Object.keys(ALLOWED_COMMANDS);
}

module.exports = {
  runCommand,
  isValidCommand,
  getAllowedCommands,
  ALLOWED_COMMANDS,
};
