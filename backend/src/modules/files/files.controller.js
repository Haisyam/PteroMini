const filesService = require("./files.service");
const projectsService = require("../projects/projects.service");
const auditService = require("../audit/audit.service");
const { ForbiddenError } = require("../../utils/errors");
const { isBlockedFile } = require("../../services/safePath");

/**
 * Helper: dapatkan project dari slug di params.
 */
function getProjectFromSlug(req) {
  return projectsService.getProjectBySlug(req.params.slug);
}

/**
 * GET /api/v1/projects/:slug/files
 * List files di direktori project.
 */
function listFiles(req, res, next) {
  try {
    const project = getProjectFromSlug(req);
    const files = filesService.listFiles(project.path, req.query.path || ".");

    res.json({
      success: true,
      message: "OK",
      data: files,
    });
  } catch (err) {
    next(err);
  }
}

/**
 * GET /api/v1/projects/:slug/files/read
 * Baca isi file teks.
 */
function readFile(req, res, next) {
  try {
    const project = getProjectFromSlug(req);
    const file = filesService.readFile(project.path, req.query.path);

    res.json({
      success: true,
      message: "OK",
      data: file,
    });
  } catch (err) {
    next(err);
  }
}

/**
 * PUT /api/v1/projects/:slug/files/write
 * Tulis isi file teks.
 */
function writeFile(req, res, next) {
  try {
    const project = getProjectFromSlug(req);
    const result = filesService.writeFile(
      project.path,
      req.body.path,
      req.body.content,
    );

    // Audit log
    auditService.logAudit({
      userId: req.user.id,
      action: "FILE_WRITTEN",
      projectId: project.id,
      ip: req.ip,
      userAgent: req.get("user-agent"),
      metadata: { path: req.body.path },
    });

    res.json({
      success: true,
      message: "File berhasil ditulis",
      data: result,
    });
  } catch (err) {
    next(err);
  }
}

/**
 * POST /api/v1/projects/:slug/files/upload
 * Upload file ke project.
 */
function uploadFile(req, res, next) {
  try {
    const project = getProjectFromSlug(req);

    if (!req.file) {
      throw new ForbiddenError("File wajib diupload");
    }

    // Cek apakah nama file diblokir
    if (isBlockedFile(req.file.originalname)) {
      throw new ForbiddenError("Tipe file ini tidak boleh diupload");
    }

    const destPath = req.body.path || ".";
    const result = filesService.saveUploadedFile(
      project.path,
      destPath,
      req.file.buffer,
      req.file.originalname,
    );

    // Audit log
    auditService.logAudit({
      userId: req.user.id,
      action: "FILE_UPLOADED",
      projectId: project.id,
      ip: req.ip,
      userAgent: req.get("user-agent"),
      metadata: { name: result.name, path: result.path, size: result.size },
    });

    res.status(201).json({
      success: true,
      message: "File berhasil diupload",
      data: result,
    });
  } catch (err) {
    next(err);
  }
}

/**
 * POST /api/v1/projects/:slug/files/mkdir
 * Buat direktori baru.
 */
function mkdir(req, res, next) {
  try {
    const project = getProjectFromSlug(req);
    const result = filesService.createDirectory(project.path, req.body.path);

    res.status(201).json({
      success: true,
      message: "Direktori berhasil dibuat",
      data: result,
    });
  } catch (err) {
    next(err);
  }
}

/**
 * PATCH /api/v1/projects/:slug/files/rename
 * Rename file/folder.
 */
function rename(req, res, next) {
  try {
    const project = getProjectFromSlug(req);
    const result = filesService.renameFile(
      project.path,
      req.body.oldPath,
      req.body.newPath,
    );

    // Audit log
    auditService.logAudit({
      userId: req.user.id,
      action: "FILE_RENAMED",
      projectId: project.id,
      ip: req.ip,
      userAgent: req.get("user-agent"),
      metadata: { oldPath: req.body.oldPath, newPath: req.body.newPath },
    });

    res.json({
      success: true,
      message: "File/folder berhasil direname",
      data: result,
    });
  } catch (err) {
    next(err);
  }
}

/**
 * DELETE /api/v1/projects/:slug/files/delete
 * Hapus file/folder.
 */
function deleteFile(req, res, next) {
  try {
    const project = getProjectFromSlug(req);
    const filePath = req.body.path || req.query.path;
    const result = filesService.deleteFile(project.path, filePath);

    // Audit log
    auditService.logAudit({
      userId: req.user.id,
      action: "FILE_DELETED",
      projectId: project.id,
      ip: req.ip,
      userAgent: req.get("user-agent"),
      metadata: { path: filePath },
    });

    res.json({
      success: true,
      message: "File/folder berhasil dihapus",
      data: result,
    });
  } catch (err) {
    next(err);
  }
}

/**
 * POST /api/v1/projects/:slug/files/extract
 * Extract file arsip (.zip) di project.
 */
function extractArchive(req, res, next) {
  try {
    const project = getProjectFromSlug(req);
    const result = filesService.extractArchive(
      project.path,
      req.body.path,
      req.body.destPath,
    );

    // Audit log
    auditService.logAudit({
      userId: req.user.id,
      action: "FILE_EXTRACTED",
      projectId: project.id,
      ip: req.ip,
      userAgent: req.get("user-agent"),
      metadata: {
        archivePath: req.body.path,
        destPath: req.body.destPath,
        extractedFiles: result.extractedFiles,
        extractedDirs: result.extractedDirs,
      },
    });

    res.json({
      success: true,
      message: `Berhasil mengekstrak ${result.extractedFiles} file dan ${result.extractedDirs} folder`,
      data: result,
    });
  } catch (err) {
    next(err);
  }
}

/**
 * POST /api/v1/projects/:slug/files/delete-bulk
 * Hapus banyak file/folder.
 */
function bulkDeleteFiles(req, res, next) {
  try {
    const project = getProjectFromSlug(req);
    const result = filesService.bulkDelete(project.path, req.body.paths);

    // Audit log
    auditService.logAudit({
      userId: req.user.id,
      action: "FILE_BULK_DELETED",
      projectId: project.id,
      ip: req.ip,
      userAgent: req.get("user-agent"),
      metadata: {
        deletedCount: result.deleted.length,
        errorCount: result.errors.length,
      },
    });

    if (result.errors.length > 0 && result.deleted.length === 0) {
      throw new Error(`Gagal menghapus file: ${result.errors[0].error}`);
    }

    res.json({
      success: true,
      message:
        result.errors.length > 0
          ? `Berhasil menghapus ${result.deleted.length} item. Gagal: ${result.errors[0].error}`
          : `Berhasil menghapus ${result.deleted.length} item`,
      data: result,
    });
  } catch (err) {
    next(err);
  }
}

/**
 * POST /api/v1/projects/:slug/files/move-bulk
 * Pindahkan banyak file/folder.
 */
function bulkMoveFiles(req, res, next) {
  try {
    const project = getProjectFromSlug(req);
    const result = filesService.bulkMove(
      project.path,
      req.body.paths,
      req.body.destDir,
    );

    // Audit log
    auditService.logAudit({
      userId: req.user.id,
      action: "FILE_BULK_MOVED",
      projectId: project.id,
      ip: req.ip,
      userAgent: req.get("user-agent"),
      metadata: {
        movedCount: result.moved.length,
        destDir: req.body.destDir,
        errorCount: result.errors.length,
      },
    });

    if (result.errors.length > 0 && result.moved.length === 0) {
      throw new Error(`Gagal memindahkan: ${result.errors[0].error}`);
    }

    res.json({
      success: true,
      message:
        result.errors.length > 0
          ? `Berhasil memindah ${result.moved.length} item. Gagal: ${result.errors[0].error}`
          : `Berhasil memindahkan ${result.moved.length} item`,
      data: result,
    });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  listFiles,
  readFile,
  writeFile,
  uploadFile,
  mkdir,
  rename,
  deleteFile,
  extractArchive,
  bulkDeleteFiles,
  bulkMoveFiles,
};
