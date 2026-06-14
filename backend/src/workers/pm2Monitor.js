const os = require('os');
const pm2Service = require('../modules/pm2/pm2Service');
const notificationsService = require('../modules/notifications/notifications.service');
const logger = require('../utils/logger');

// Simpan state sebelumnya untuk mendeteksi perubahan
const processStates = new Map();
// Cooldown notifikasi memory per process agar tidak spam (misal: 1 jam)
const memoryCooldown = new Map();
const MEMORY_COOLDOWN_MS = 60 * 60 * 1000;

let intervalId = null;

async function checkProcesses() {
  try {
    // Cek apakah monitor diaktifkan di pengaturan global
    if (!notificationsService.isMonitorEnabled()) return;

    const processes = await pm2Service.getAllProcesses();
    const totalMem = os.totalmem();

    for (const proc of processes) {
      const pm2Name = proc.name;
      const status = proc.pm2_env?.status;
      const memory = proc.monit?.memory || 0; // bytes

      const prevState = processStates.get(pm2Name);

      // 1. Cek perubahan status (online -> stopped/errored)
      if (prevState && prevState.status === 'online' && (status === 'stopped' || status === 'errored')) {
        notificationsService.addNotification(
          'ERROR',
          'PM2 Process Stopped',
          `Proses ${pm2Name} tiba-tiba berhenti atau error.`
        );
      }

      // 2. Cek memory (jika > 80% dari total RAM VPS)
      const memoryPercent = (memory / totalMem) * 100;
      if (memoryPercent > 80) {
        const lastWarn = memoryCooldown.get(pm2Name) || 0;
        const now = Date.now();

        // Cek cooldown
        if (now - lastWarn > MEMORY_COOLDOWN_MS) {
          notificationsService.addNotification(
            'WARNING',
            'High Memory Usage',
            `Proses ${pm2Name} menggunakan memori yang tinggi (${memoryPercent.toFixed(1)}%).`
          );
          memoryCooldown.set(pm2Name, now);
        }
      } else if (memoryPercent < 60) {
        // Hapus cooldown jika memori sudah normal kembali
        memoryCooldown.delete(pm2Name);
      }

      // Update state
      processStates.set(pm2Name, { status, memory });
    }
  } catch (err) {
    logger.error({ err }, 'PM2 Monitor Error');
  }
}

function startMonitor(intervalMs = 30000) {
  if (intervalId) return;
  logger.info(`Starting PM2 Monitor Worker (Interval: ${intervalMs}ms)`);
  intervalId = setInterval(checkProcesses, intervalMs);
}

function stopMonitor() {
  if (intervalId) {
    clearInterval(intervalId);
    intervalId = null;
    logger.info('Stopped PM2 Monitor Worker');
  }
}

module.exports = {
  startMonitor,
  stopMonitor,
};
