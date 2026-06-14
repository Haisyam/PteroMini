const path = require('path');
const config = require('./env');

// Resolve semua path relatif dari root backend
const ROOT_DIR = path.resolve(__dirname, '../..');

const PATHS = {
  // Root directory backend
  ROOT_DIR,

  // Folder tempat semua project user disimpan
  PROJECTS_ROOT: path.resolve(ROOT_DIR, config.PROJECTS_ROOT),

  // Path ke file database SQLite
  DB_PATH: path.resolve(ROOT_DIR, config.DB_PATH),

  // Folder data (parent dari DB)
  DATA_DIR: path.resolve(ROOT_DIR, path.dirname(config.DB_PATH)),
};

module.exports = PATHS;
