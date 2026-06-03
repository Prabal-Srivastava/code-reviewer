const BASE = import.meta.env.VITE_API_URL ?? '';

/**
 * Thin fetch wrapper that:
 *  - Prepends the API base URL
 *  - Injects Bearer token when provided
 *  - Throws a structured error on 4xx/5xx with special 429 handling
 */
export async function apiFetch(path, { token, ...options } = {}) {
  const headers = { ...(options.headers || {}) };
  if (token) headers['Authorization'] = `Bearer ${token}`;
  if (!(options.body instanceof FormData) && !headers['Content-Type']) {
    headers['Content-Type'] = 'application/json';
  }

  const res = await fetch(`${BASE}${path}`, { ...options, headers });

  if (res.status === 429) {
    const retryAfter = res.headers.get('Retry-After') || '60';
    const err = new Error(`Rate limit reached — please wait ${retryAfter}s before retrying.`);
    err.status = 429;
    err.retryAfter = Number(retryAfter);
    throw err;
  }

  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    const err = new Error(data.detail || `Request failed (${res.status})`);
    err.status = res.status;
    throw err;
  }

  return res.json();
}
