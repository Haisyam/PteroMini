import apiClient from '../lib/apiClient';
import env from '../config/env';
import { getAccessToken } from '../lib/auth';

/**
 * Log service - fetch logs dan SSE streaming.
 */
export async function getLogs(slug, lines = 100) {
  const { data } = await apiClient.get(`/api/v1/projects/${slug}/pm2/logs`, {
    params: { lines },
  });
  return data;
}

/**
 * Buat SSE connection untuk realtime log streaming.
 * @param {string} slug
 * @param {function} onMessage - callback untuk setiap log line
 * @param {function} onError - callback untuk error
 * @returns {EventSource} - close() untuk disconnect
 */
export function streamLogs(slug, onMessage, onError) {
  const token = getAccessToken();
  const url = `${env.API_BASE_URL}/api/v1/projects/${slug}/pm2/logs?stream=true&token=${token}`;

  const eventSource = new EventSource(url);

  eventSource.onmessage = (event) => {
    try {
      const data = JSON.parse(event.data);
      onMessage(data);
    } catch {
      onMessage({ type: 'raw', data: event.data });
    }
  };

  eventSource.onerror = () => {
    if (onError) onError();
    eventSource.close();
  };

  return eventSource;
}
