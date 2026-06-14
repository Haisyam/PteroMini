import apiClient from '../lib/apiClient';

/**
 * Auth service - API calls untuk authentication.
 * Endpoint adapted ke backend /api/v1/auth/*.
 */
export async function login(email, password) {
  const { data } = await apiClient.post('/api/v1/auth/login', { email, password });
  return data;
}

export async function logout(refreshToken) {
  const { data } = await apiClient.post('/api/v1/auth/logout', { refreshToken });
  return data;
}

export async function getMe() {
  const { data } = await apiClient.get('/api/v1/auth/me');
  return data;
}
