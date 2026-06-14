/**
 * Environment configuration.
 * Hanya VITE_* variables yang boleh digunakan - tidak ada secret.
 */
const env = {
  APP_NAME: import.meta.env.VITE_APP_NAME || 'Runner PM2 Panel',
  API_BASE_URL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000',
  IS_DEV: import.meta.env.DEV,
  IS_PROD: import.meta.env.PROD,
};

export default env;
