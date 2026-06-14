import apiClient from '../lib/apiClient';

/**
 * Project service - CRUD dan PM2 status.
 * Endpoint adapted ke backend /api/v1/projects/*.
 */
export async function getProjects() {
  const { data } = await apiClient.get('/api/v1/projects');
  return data;
}

export async function getProject(slug) {
  const { data } = await apiClient.get(`/api/v1/projects/${slug}`);
  return data;
}

export async function createProject(projectData) {
  const { data } = await apiClient.post('/api/v1/projects', projectData);
  return data;
}

export async function updateProject(slug, updates) {
  const { data } = await apiClient.patch(`/api/v1/projects/${slug}`, updates);
  return data;
}

export async function deleteProject(slug) {
  const { data } = await apiClient.delete(`/api/v1/projects/${slug}`);
  return data;
}

export async function getProjectPm2Status(slug) {
  const { data } = await apiClient.get(`/api/v1/projects/${slug}/pm2/status`);
  return data;
}

export async function getAllPm2Processes() {
  const { data } = await apiClient.get('/api/v1/pm2/processes');
  return data;
}
