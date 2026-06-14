const fs = require('fs');
const path = require('path');
const { validatePath } = require('../../services/safePath');
const { NotFoundError, AppError } = require('../../utils/errors');

/**
 * List files di direktori project.
 * Return array of { name, type, size, modified }.
 */
function listFiles(projectRoot, requestedPath) {
  const targetPath = validatePath(projectRoot, requestedPath);

  if (!fs.existsSync(targetPath)) {
    throw new NotFoundError('Direktori tidak ditemukan');
  }

  const stat = fs.statSync(targetPath);
  if (!stat.isDirectory()) {
    throw new AppError('Path bukan direktori', 400);
  }

  const entries = fs.readdirSync(targetPath, { withFileTypes: true });
  return entries.map((entry) => {
    const fullPath = path.join(targetPath, entry.name);
    const entryStat = fs.statSync(fullPath);
    return {
      name: entry.name,
      type: entry.isDirectory() ? 'directory' : 'file',
      size: entry.isFile() ? entryStat.size : null,
      modified: entryStat.mtime.toISOString(),
    };
  });
}

/**
 * Baca isi file teks.
 */
function readFile(projectRoot, requestedPath) {
  const targetPath = validatePath(projectRoot, requestedPath);

  if (!fs.existsSync(targetPath)) {
    throw new NotFoundError('File tidak ditemukan');
  }

  const stat = fs.statSync(targetPath);
  if (stat.isDirectory()) {
    throw new AppError('Path adalah direktori, bukan file', 400);
  }

  // Batasi ukuran file yang boleh dibaca (max 5MB)
  if (stat.size > 5 * 1024 * 1024) {
    throw new AppError('File terlalu besar untuk dibaca (max 5MB)', 400);
  }

  const content = fs.readFileSync(targetPath, 'utf-8');
  return {
    path: requestedPath,
    content,
    size: stat.size,
    modified: stat.mtime.toISOString(),
  };
}

/**
 * Tulis isi file teks.
 */
function writeFile(projectRoot, requestedPath, content) {
  const targetPath = validatePath(projectRoot, requestedPath);

  // Pastikan direktori parent ada
  const dir = path.dirname(targetPath);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }

  fs.writeFileSync(targetPath, content, 'utf-8');

  const stat = fs.statSync(targetPath);
  return {
    path: requestedPath,
    size: stat.size,
    modified: stat.mtime.toISOString(),
  };
}

/**
 * Buat direktori.
 */
function createDirectory(projectRoot, requestedPath) {
  const targetPath = validatePath(projectRoot, requestedPath);

  if (fs.existsSync(targetPath)) {
    throw new AppError('Direktori sudah ada', 409);
  }

  fs.mkdirSync(targetPath, { recursive: true });
  return { path: requestedPath };
}

/**
 * Fungsi helper untuk memindahkan file/folder dengan aman.
 * Di Windows, fs.renameSync sering gagal dengan EPERM pada folder.
 * Jika renameSync gagal, kita gunakan cpSync lalu rmSync.
 */
function safeMoveSync(sourcePath, newTargetPath) {
  try {
    fs.renameSync(sourcePath, newTargetPath);
  } catch (err) {
    if (err.code === 'EXDEV' || err.code === 'EPERM' || err.code === 'EACCES') {
      fs.cpSync(sourcePath, newTargetPath, { recursive: true });
      fs.rmSync(sourcePath, { recursive: true, force: true });
    } else {
      throw err;
    }
  }
}

/**
 * Rename file/folder.
 */
function renameFile(projectRoot, oldPath, newPath) {
  const oldTarget = validatePath(projectRoot, oldPath);
  const newTarget = validatePath(projectRoot, newPath);

  if (!fs.existsSync(oldTarget)) {
    throw new NotFoundError('File/folder sumber tidak ditemukan');
  }

  if (fs.existsSync(newTarget)) {
    throw new AppError('File/folder tujuan sudah ada', 409);
  }

  // Pastikan direktori parent tujuan ada
  const dir = path.dirname(newTarget);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }

  safeMoveSync(oldTarget, newTarget);
  return { oldPath, newPath };
}

/**
 * Hapus file/folder.
 */
function deleteFile(projectRoot, requestedPath) {
  const targetPath = validatePath(projectRoot, requestedPath);

  if (!fs.existsSync(targetPath)) {
    throw new NotFoundError('File/folder tidak ditemukan');
  }

  const stat = fs.statSync(targetPath);
  if (stat.isDirectory()) {
    fs.rmSync(targetPath, { recursive: true, force: true });
  } else {
    fs.unlinkSync(targetPath);
  }

  return { path: requestedPath };
}

/**
 * Simpan file yang diupload ke project.
 */
function saveUploadedFile(projectRoot, requestedPath, fileBuffer, originalName) {
  const fileName = path.basename(originalName).replace(/[^a-zA-Z0-9._-]/g, '_');
  const destDir = validatePath(projectRoot, requestedPath || '.');

  // Pastikan direktori tujuan ada
  if (!fs.existsSync(destDir)) {
    fs.mkdirSync(destDir, { recursive: true });
  }

  const destPath = path.join(destDir, fileName);

  // Validasi bahwa dest path masih di dalam project root
  validatePath(projectRoot, path.relative(path.resolve(projectRoot), destPath));

  fs.writeFileSync(destPath, fileBuffer);

  const stat = fs.statSync(destPath);
  return {
    name: fileName,
    path: path.relative(path.resolve(projectRoot), destPath).replace(/\\/g, '/'),
    size: stat.size,
  };
}

/**
 * Extract file arsip (.zip) ke direktori project.
 * Menggunakan adm-zip (pure JS, tanpa shell command).
 * Validasi: semua file yang diekstrak harus tetap di dalam project root (zip-slip prevention).
 */
function extractArchive(projectRoot, archivePath, destPath) {
  const AdmZip = require('adm-zip');

  const resolvedRoot = path.resolve(projectRoot);
  const archiveFullPath = validatePath(projectRoot, archivePath);

  if (!fs.existsSync(archiveFullPath)) {
    throw new NotFoundError('File arsip tidak ditemukan');
  }

  const stat = fs.statSync(archiveFullPath);
  if (stat.isDirectory()) {
    throw new AppError('Path adalah direktori, bukan file arsip', 400);
  }

  // Batasi ukuran arsip (max 100MB)
  if (stat.size > 100 * 1024 * 1024) {
    throw new AppError('File arsip terlalu besar (max 100MB)', 400);
  }

  // Cek ekstensi
  const ext = path.extname(archiveFullPath).toLowerCase();
  if (ext !== '.zip') {
    throw new AppError('Hanya file .zip yang didukung untuk ekstraksi', 400);
  }

  // Tentukan direktori tujuan
  const destDir = validatePath(projectRoot, destPath || '.');

  if (!fs.existsSync(destDir)) {
    fs.mkdirSync(destDir, { recursive: true });
  }

  // Extract menggunakan adm-zip
  const zip = new AdmZip(archiveFullPath);
  const entries = zip.getEntries();

  // Validasi semua entry path (zip-slip prevention)
  for (const entry of entries) {
    const entryPath = path.resolve(destDir, entry.entryName);
    if (!entryPath.startsWith(resolvedRoot)) {
      throw new AppError('File arsip mengandung path berbahaya (zip-slip detected)', 400);
    }
  }

  // Extract
  zip.extractAllTo(destDir, true);

  const extractedFiles = entries.map((e) => e.entryName).filter((name) => !name.endsWith('/'));
  const extractedDirs = entries.map((e) => e.entryName).filter((name) => name.endsWith('/'));

  return {
    archivePath,
    destPath: destPath || '.',
    extractedFiles: extractedFiles.length,
    extractedDirs: extractedDirs.length,
    entries: extractedFiles.slice(0, 50), // Max 50 entries untuk response
  };
}

/**
 * Hapus banyak file/folder sekaligus.
 */
function bulkDelete(projectRoot, paths) {
  const deleted = [];
  const errors = [];

  for (const requestedPath of paths) {
    try {
      const targetPath = validatePath(projectRoot, requestedPath);
      if (fs.existsSync(targetPath)) {
        const stat = fs.statSync(targetPath);
        if (stat.isDirectory()) {
          fs.rmSync(targetPath, { recursive: true, force: true });
        } else {
          fs.unlinkSync(targetPath);
        }
        deleted.push(requestedPath);
      }
    } catch (err) {
      errors.push({ path: requestedPath, error: err.message });
    }
  }

  return { deleted, errors };
}

/**
 * Pindahkan banyak file/folder ke direktori tujuan.
 */
function bulkMove(projectRoot, paths, destDir) {
  const moved = [];
  const errors = [];
  
  const destTargetPath = validatePath(projectRoot, destDir);
  if (!fs.existsSync(destTargetPath)) {
    fs.mkdirSync(destTargetPath, { recursive: true });
  }

  for (const requestedPath of paths) {
    try {
      const sourcePath = validatePath(projectRoot, requestedPath);
      if (fs.existsSync(sourcePath)) {
        const fileName = path.basename(sourcePath);
        const newTargetPath = path.join(destTargetPath, fileName);
        
        // Pastikan tujuan masih di dalam project root
        validatePath(projectRoot, path.relative(path.resolve(projectRoot), newTargetPath));
        
        if (sourcePath === newTargetPath) {
          // File dipindahkan ke lokasi yang sama, abaikan
          moved.push({ oldPath: requestedPath, newPath: requestedPath });
          continue;
        }

        if (newTargetPath.startsWith(sourcePath + path.sep)) {
          throw new Error('Tidak bisa memindahkan folder ke dalam dirinya sendiri');
        }
        
        if (fs.existsSync(newTargetPath)) {
          throw new Error('File/folder dengan nama yang sama sudah ada di tujuan');
        }
        
        safeMoveSync(sourcePath, newTargetPath);
        
        // Return path relatif
        const relNewPath = path.relative(path.resolve(projectRoot), newTargetPath).replace(/\\/g, '/');
        moved.push({ oldPath: requestedPath, newPath: relNewPath });
      } else {
        throw new Error('File/folder sumber tidak ditemukan');
      }
    } catch (err) {
      errors.push({ path: requestedPath, error: err.message });
    }
  }

  return { moved, errors };
}

module.exports = {
  listFiles,
  readFile,
  writeFile,
  createDirectory,
  renameFile,
  deleteFile,
  saveUploadedFile,
  extractArchive,
  bulkDelete,
  bulkMove,
};
