const configuredApiUrl = import.meta.env.VITE_API_URL?.trim();
const localApiUrl = import.meta.env.DEV ? 'http://localhost:5000/api' : '';
const API_BASE_URL = (configuredApiUrl || localApiUrl).replace(/\/+$/, '');

export async function apiRequest(path, { token, ...options } = {}) {
  if (!API_BASE_URL) {
    throw new Error('Hotel service is not configured. Set VITE_API_URL in the deployment environment.');
  }

  const headers = new Headers(options.headers || {});
  if (options.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }
  if (token) headers.set('Authorization', `Bearer ${token}`);

  let response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, { ...options, headers });
  } catch {
    throw new Error('Could not reach the hotel service. Check the API URL and try again.');
  }

  let body;
  try {
    body = await response.json();
  } catch {
    throw new Error('The hotel service returned an invalid response.');
  }

  if (!response.ok) {
    const error = new Error(body.message || `The request failed (${response.status}).`);
    error.status = response.status;
    throw error;
  }

  return body;
}

export function getApiBaseUrl() {
  return API_BASE_URL;
}
