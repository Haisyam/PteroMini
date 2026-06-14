const { z } = require('zod');

const filePathQuery = z.object({
  path: z.string().default('.'),
});

const writeFileSchema = z.object({
  path: z.string().min(1, 'Path wajib diisi'),
  content: z.string(),
});

const mkdirSchema = z.object({
  path: z.string().min(1, 'Path wajib diisi'),
});

const renameSchema = z.object({
  oldPath: z.string().min(1, 'Path lama wajib diisi'),
  newPath: z.string().min(1, 'Path baru wajib diisi'),
});

const deleteFileSchema = z.object({
  path: z.string().min(1, 'Path wajib diisi'),
});

const extractArchiveSchema = z.object({
  path: z.string().min(1, 'Path file arsip wajib diisi'),
  destPath: z.string().optional().default('.'),
});

const bulkMoveSchema = z.object({
  paths: z.array(z.string()).min(1, 'Minimal 1 file/folder dipilih'),
  destDir: z.string().default('.'),
});

const bulkDeleteSchema = z.object({
  paths: z.array(z.string()).min(1, 'Minimal 1 file/folder dipilih'),
});

module.exports = {
  filePathQuery,
  writeFileSchema,
  mkdirSchema,
  renameSchema,
  deleteFileSchema,
  extractArchiveSchema,
  bulkMoveSchema,
  bulkDeleteSchema,
};
