import axios from 'axios';
import env from '../config/env';
import { getAccessToken, clearTokens } from './auth';

/**
 * Axios API client terpusat.
 * - Base URL dari VITE_API_BASE_URL
 * - Auto-attach Bearer token
 * - 401 interceptor → clear auth & redirect /login
 * - Error normalizer untuk UI konsisten
 */
const apiClient = axios.create({
  baseURL: env.API_BASE_URL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor - attach token
apiClient.interceptors.request.use(
  (config) => {
    const token = getAccessToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor - handle errors
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response) {
      const { status } = error.response;

      // 401: Unauthorized → clear auth dan redirect
      if (status === 401) {
        clearTokens();
        // Redirect hanya jika bukan di halaman login
        if (!window.location.pathname.includes('/login')) {
          window.location.href = '/login';
        }
      }
    }

    return Promise.reject(normalizeError(error));
  }
);

/**
 * Normalize error agar UI konsisten.
 * Tidak menampilkan stack trace backend ke user.
 */
function normalizeError(error) {
  if (error.response) {
    const { status, data } = error.response;
    return {
      status,
      message: data?.message || getDefaultMessage(status),
      errors: data?.errors || [],
      isNetworkError: false,
    };
  }

  if (error.request) {
    return {
      status: 0,
      message: 'Tidak dapat terhubung ke server. Periksa koneksi Anda.',
      errors: [],
      isNetworkError: true,
    };
  }

  return {
    status: 0,
    message: error.message || 'Terjadi kesalahan',
    errors: [],
    isNetworkError: false,
  };
}

function getDefaultMessage(status) {
  const messages = {
    400: 'Data yang dikirim tidak valid',
    401: 'Sesi Anda telah berakhir. Silakan login kembali.',
    403: 'Anda tidak memiliki akses untuk melakukan ini',
    404: 'Data tidak ditemukan',
    409: 'Data konflik, mungkin sudah ada',
    429: 'Terlalu banyak permintaan. Coba lagi nanti.',
    500: 'Terjadi kesalahan pada server',
  };
  return messages[status] || 'Terjadi kesalahan';
}

export default apiClient;
