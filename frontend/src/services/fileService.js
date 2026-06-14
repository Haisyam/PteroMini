import apiClient from '../lib/apiClient';

/**
 * File service - file manager operations.
 * Endpoint adapted ke backend /api/v1/projects/:slug/files/*.
 */
export async function listFiles(slug, path = '.') {
  const { data } = await apiClient.get(`/api/v1/projects/${slug}/files`, {
    params: { path },
  });
  return data;
}

export async function readFile(slug, path) {
  const { data } = await apiClient.get(`/api/v1/projects/${slug}/files/read`, {
    params: { path },
  });
  return data;
}

export async function writeFile(slug, path, content) {
  const { data } = await apiClient.put(`/api/v1/projects/${slug}/files/write`, {
    path,
    content,
  });
  return data;
}

export async function uploadFile(slug, file, destPath = '.') {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('path', destPath);

  const { data } = await apiClient.post(`/api/v1/projects/${slug}/files/upload`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return data;
}

export async function createDirectory(slug, path) {
  const { data } = await apiClient.post(`/api/v1/projects/${slug}/files/mkdir`, { path });
  return data;
}

export async function renameFile(slug, oldPath, newPath) {
  const { data } = await apiClient.patch(`/api/v1/projects/${slug}/files/rename`, {
    oldPath,
    newPath,
  });
  return data;
}

export async function extractFile(slug, path, destPath = '.') {
  const { data } = await apiClient.post(`/api/v1/projects/${slug}/files/extract`, {
    path,
    destPath,
  });
  return data;
}

export async function deleteFile(slug, path) {
  const { data } = await apiClient.delete(`/api/v1/projects/${slug}/files/delete`, {
    data: { path },
  });
  return data;
}

export async function bulkDeleteFiles(slug, paths) {
  const { data } = await apiClient.post(`/api/v1/projects/${slug}/files/delete-bulk`, {
    paths,
  });
  return data;
}

export async function bulkMoveFiles(slug, paths, destDir) {
  const { data } = await apiClient.post(`/api/v1/projects/${slug}/files/move-bulk`, {
    paths,
    destDir,
  });
  return data;
}
