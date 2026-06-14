/**
 * In-memory / browser token management.
 * Jika rememberMe aktif, disimpan di localStorage.
 * Jika tidak, disimpan di sessionStorage.
 */

let accessToken = null;
let refreshToken = null;

export function getAccessToken() {
  return accessToken || localStorage.getItem('accessToken') || sessionStorage.getItem('accessToken');
}

export function getRefreshToken() {
  return refreshToken || localStorage.getItem('refreshToken') || sessionStorage.getItem('refreshToken');
}

export function setTokens(access, refresh, rememberMe = false) {
  accessToken = access;
  refreshToken = refresh;

  if (rememberMe) {
    localStorage.setItem('accessToken', access);
    localStorage.setItem('refreshToken', refresh);
    sessionStorage.removeItem('accessToken');
    sessionStorage.removeItem('refreshToken');
  } else {
    sessionStorage.setItem('accessToken', access);
    sessionStorage.setItem('refreshToken', refresh);
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
  }
}

export function clearTokens() {
  accessToken = null;
  refreshToken = null;
  localStorage.removeItem('accessToken');
  localStorage.removeItem('refreshToken');
  sessionStorage.removeItem('accessToken');
  sessionStorage.removeItem('refreshToken');
}

export function hasToken() {
  return !!getAccessToken();
}
