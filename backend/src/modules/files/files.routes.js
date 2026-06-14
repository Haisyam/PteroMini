const { Router } = require('express');
const multer = require('multer');
const filesController = require('./files.controller');
const auth = require('../../middlewares/auth');
const validate = require('../../middlewares/validate');
const { uploadLimiter } = require('../../middlewares/rateLimit');
const { slugParam } = require('../projects/projects.schema');
const { filePathQuery, writeFileSchema, mkdirSchema, renameSchema, deleteFileSchema, extractArchiveSchema, bulkMoveSchema, bulkDeleteSchema } = require('./files.schema');
const config = require('../../config/env');

const router = Router();

// Multer config - simpan di memory buffer, batasi ukuran
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: config.MAX_UPLOAD_SIZE,
  },
});

// Semua routes protected dan butuh valid slug
router.use('/projects/:slug/files', auth, validate({ params: slugParam }));

// GET /api/v1/projects/:slug/files
router.get(
  '/projects/:slug/files',
  validate({ query: filePathQuery }),
  filesController.listFiles
);

// GET /api/v1/projects/:slug/files/read
router.get(
  '/projects/:slug/files/read',
  validate({ query: filePathQuery }),
  filesController.readFile
);

// PUT /api/v1/projects/:slug/files/write
router.put(
  '/projects/:slug/files/write',
  validate({ body: writeFileSchema }),
  filesController.writeFile
);

// POST /api/v1/projects/:slug/files/upload
router.post(
  '/projects/:slug/files/upload',
  uploadLimiter,
  upload.single('file'),
  filesController.uploadFile
);

// POST /api/v1/projects/:slug/files/mkdir
router.post(
  '/projects/:slug/files/mkdir',
  validate({ body: mkdirSchema }),
  filesController.mkdir
);

// PATCH /api/v1/projects/:slug/files/rename
router.patch(
  '/projects/:slug/files/rename',
  validate({ body: renameSchema }),
  filesController.rename
);

// DELETE /api/v1/projects/:slug/files/delete
router.delete(
  '/projects/:slug/files/delete',
  validate({ body: deleteFileSchema }),
  filesController.deleteFile
);

// POST /api/v1/projects/:slug/files/extract
router.post(
  '/projects/:slug/files/extract',
  validate({ body: extractArchiveSchema }),
  filesController.extractArchive
);

// POST /api/v1/projects/:slug/files/delete-bulk
router.post(
  '/projects/:slug/files/delete-bulk',
  validate({ body: bulkDeleteSchema }),
  filesController.bulkDeleteFiles
);

// POST /api/v1/projects/:slug/files/move-bulk
router.post(
  '/projects/:slug/files/move-bulk',
  validate({ body: bulkMoveSchema }),
  filesController.bulkMoveFiles
);

module.exports = router;
