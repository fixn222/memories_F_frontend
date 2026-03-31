const DEFAULT_API_BASE_URL = 'https://memoriesfbackend-production.up.railway.app';

function trimTrailingSlash(value) {
  return value.endsWith('/') ? value.slice(0, -1) : value;
}

export const API_BASE_URL = trimTrailingSlash(
  import.meta.env.VITE_API_BASE_URL || DEFAULT_API_BASE_URL
);

export function buildApiUrl(path) {
  if (/^https?:\/\//i.test(path)) return path;
  return `${API_BASE_URL}${path.startsWith('/') ? path : `/${path}`}`;
}

export async function safeJson(response) {
  const text = await response.text();
  return text ? JSON.parse(text) : {};
}

export function getErrorMessage(error, fallback = 'Something went wrong') {
  if (error instanceof Error && error.message) {
    return error.message;
  }

  return fallback;
}

export async function apiFetch(url, options = {}) {
  const response = await fetch(buildApiUrl(url), options);
  const data = await safeJson(response);

  if (!response.ok) {
    throw new Error(data.message || `Request failed with status ${response.status}`);
  }

  return data;
}
