const logger = require('../utils/logger');

/**
 * SSE Log Streamer untuk PM2 logs.
 * Mengirim logs sebagai Server-Sent Events.
 */
function createLogStream(res, pm2Name) {
  // Set SSE headers
  res.writeHead(200, {
    'Content-Type': 'text/event-stream',
    'Cache-Control': 'no-cache',
    'Connection': 'keep-alive',
    'X-Accel-Buffering': 'no',
  });

  res.write('data: {"type":"connected","message":"Log stream connected"}\n\n');

  const { spawn } = require('child_process');

  // Stream PM2 logs
  const child = spawn('pm2', ['logs', pm2Name, '--raw'], {
    shell: false,
    timeout: 300000, // 5 menit max stream
  });

  child.stdout.on('data', (data) => {
    const lines = data.toString().split('\n').filter(Boolean);
    for (const line of lines) {
      res.write(`data: ${JSON.stringify({ type: 'stdout', data: line })}\n\n`);
    }
  });

  child.stderr.on('data', (data) => {
    const lines = data.toString().split('\n').filter(Boolean);
    for (const line of lines) {
      res.write(`data: ${JSON.stringify({ type: 'stderr', data: line })}\n\n`);
    }
  });

  child.on('error', (err) => {
    logger.error({ err, pm2Name }, 'Log stream error');
    res.write(`data: ${JSON.stringify({ type: 'error', data: err.message })}\n\n`);
    res.end();
  });

  child.on('close', () => {
    res.write(`data: ${JSON.stringify({ type: 'closed', data: 'Stream ended' })}\n\n`);
    res.end();
  });

  // Cleanup saat client disconnect
  res.on('close', () => {
    child.kill('SIGTERM');
    logger.info({ pm2Name }, 'Log stream client disconnected');
  });
}

module.exports = {
  createLogStream,
};
