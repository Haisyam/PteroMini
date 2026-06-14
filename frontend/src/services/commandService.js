import apiClient from '../lib/apiClient';

/**
 * Command service - hanya commandKey based, TIDAK ada command bebas.
 * Per CYBERSECURITY_Frontend.md section 8.
 */
export async function runInstall(slug) {
  const { data } = await apiClient.post(`/api/v1/projects/${slug}/commands/install`);
  return data;
}

export async function runBuild(slug) {
  const { data } = await apiClient.post(`/api/v1/projects/${slug}/commands/build`);
  return data;
}

export async function pm2Start(slug) {
  const { data } = await apiClient.post(`/api/v1/projects/${slug}/commands/start`);
  return data;
}

export async function pm2Stop(slug) {
  const { data } = await apiClient.post(`/api/v1/projects/${slug}/commands/stop`);
  return data;
}

export async function pm2Restart(slug) {
  const { data } = await apiClient.post(`/api/v1/projects/${slug}/commands/restart`);
  return data;
}

export async function pm2Delete(slug) {
  const { data } = await apiClient.post(`/api/v1/projects/${slug}/commands/delete-process`);
  return data;
}

/**
 * Daftar command yang tersedia di UI.
 * Hanya commandKey, tidak ada input shell bebas.
 */
export const AVAILABLE_COMMANDS = [
  { key: 'install', label: 'npm install', icon: 'Download', color: 'blue', confirm: true },
  { key: 'build', label: 'npm run build', icon: 'Hammer', color: 'amber', confirm: true },
  { key: 'start', label: 'PM2 Start', icon: 'Play', color: 'emerald', confirm: false },
  { key: 'stop', label: 'PM2 Stop', icon: 'Square', color: 'red', confirm: true },
  { key: 'restart', label: 'PM2 Restart', icon: 'RefreshCw', color: 'violet', confirm: true },
  { key: 'delete', label: 'PM2 Delete', icon: 'Trash2', color: 'red', confirm: true },
];
