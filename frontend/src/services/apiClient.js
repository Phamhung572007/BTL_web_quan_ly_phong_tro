const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export function assetUrl(path) {
  if (!path) return '';
  if (/^(?:https?:|data:|blob:)/i.test(path)) return path;

  const apiOrigin = new URL(API_BASE, window.location.origin).origin;
  return new URL(path.startsWith('/') ? path : `/${path}`, apiOrigin).toString();
}

export async function callApi(endpoint, options = {}) {
  const token = localStorage.getItem('accessToken');
  const isFormData = options.body instanceof FormData;

  const response = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers: {
      ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers || {}),
    },
  });

  const result = await response.json();
  if (!response.ok || result.success === false) {
    throw new Error(result.message || 'Có lỗi xảy ra từ máy chủ');
  }
  return result;
}
