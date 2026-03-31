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
  const response = await fetch(url, options);
  const data = await safeJson(response);

  if (!response.ok) {
    throw new Error(data.message || `Request failed with status ${response.status}`);
  }

  return data;
}
