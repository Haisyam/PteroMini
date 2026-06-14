/**
 * Env service - mock adapter.
 * Backend belum punya endpoint env dedicated.
 * Service ini siap untuk API asli, sementara pakai mock.
 */

const MOCK_ENV = [
  { key: 'NODE_ENV', value: 'production', isSecret: false },
  { key: 'PORT', value: '3000', isSecret: false },
  { key: 'DATABASE_URL', value: '••••••••', isSecret: true },
];

export async function getEnvVars(/* slug */) {
  // TODO: Ganti dengan API call saat backend ready
  // const { data } = await apiClient.get(`/api/v1/projects/${slug}/env`);
  return { success: true, data: MOCK_ENV };
}

export async function updateEnvVars(/* slug, envVars */) {
  // TODO: Ganti dengan API call saat backend ready
  // const { data } = await apiClient.put(`/api/v1/projects/${slug}/env`, { envVars });
  return { success: true, message: 'Env variables updated (mock)' };
}
