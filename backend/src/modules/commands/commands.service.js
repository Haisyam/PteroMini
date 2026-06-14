const { v4: uuidv4 } = require('uuid');
const { getDb } = require('../../db/index');

/**
 * Buat record command run baru.
 */
function createCommandRun(projectId, command) {
  const db = getDb();
  const id = uuidv4();
  db.prepare(
    'INSERT INTO command_runs (id, project_id, command, status) VALUES (?, ?, ?, ?)'
  ).run(id, projectId, command, 'running');
  return id;
}

/**
 * Update command run setelah selesai.
 */
function finishCommandRun(id, { status, stdout, stderr, exitCode }) {
  const db = getDb();
  db.prepare(
    "UPDATE command_runs SET status = ?, stdout = ?, stderr = ?, exit_code = ?, finished_at = datetime('now') WHERE id = ?"
  ).run(status, stdout, stderr, exitCode, id);
}

/**
 * Dapatkan command run by ID.
 */
function getCommandRun(id) {
  const db = getDb();
  return db.prepare('SELECT * FROM command_runs WHERE id = ?').get(id);
}

/**
 * Dapatkan command runs untuk project.
 */
function getCommandRunsByProject(projectId, limit = 20) {
  const db = getDb();
  return db.prepare(
    'SELECT * FROM command_runs WHERE project_id = ? ORDER BY started_at DESC LIMIT ?'
  ).all(projectId, limit);
}

module.exports = {
  createCommandRun,
  finishCommandRun,
  getCommandRun,
  getCommandRunsByProject,
};
