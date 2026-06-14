import apiClient from '../lib/apiClient';

export async function getNotifications() {
  const { data } = await apiClient.get('/api/v1/notifications');
  return data;
}

export async function markAsRead(id) {
  const { data } = await apiClient.patch(`/api/v1/notifications/${id}/read`);
  return data;
}

export async function markAllAsRead() {
  const { data } = await apiClient.post('/api/v1/notifications/read-all');
  return data;
}

export async function clearAll() {
  const { data } = await apiClient.delete('/api/v1/notifications');
  return data;
}

export async function getSettings() {
  const { data } = await apiClient.get('/api/v1/notifications/settings');
  return data;
}

export async function toggleMonitor(enabled) {
  const { data } = await apiClient.post('/api/v1/notifications/settings/toggle', { enabled });
  return data;
}
