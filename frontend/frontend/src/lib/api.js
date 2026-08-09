/**
 * api.js — thin fetch wrapper for backend + Next.js Route Handler calls.
 *
 * - Calls that go through Next.js Route Handlers (/api/auth/*)
 *   handle cookie-setting server-side.
 * - Calls that need the auth token (protected backend routes) are handled
 *   by the Route Handlers, which forward the cookie automatically.
 */

const BACKEND_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

/**
 * Generic fetch helper. Throws an Error with .message from the JSON body on
 * non-2xx responses so callers can catch and display it directly.
 */
export async function apiFetch(url, options = {}) {
  const isFormData = typeof FormData !== 'undefined' && options.body instanceof FormData;
  
  const headers = { ...options.headers };
  if (!isFormData && !headers['Content-Type']) {
    headers['Content-Type'] = 'application/json';
  }

  const res = await fetch(url, {
    credentials: 'include', // send cookies on same-origin Next.js API calls
    ...options,
    headers,
  });

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    const err = new Error(data.message || `Request failed with status ${res.status}`);
    err.status = res.status;
    throw err;
  }

  return data;
}

// ── Auth (via Next.js Route Handlers — they set/clear the httpOnly cookie) ──

export const authApi = {
  register: (body) =>
    apiFetch('/api/auth/register', { method: 'POST', body: JSON.stringify(body) }),

  login: (body) =>
    apiFetch('/api/auth/login', { method: 'POST', body: JSON.stringify(body) }),

  logout: () =>
    apiFetch('/api/auth/logout', { method: 'POST' }),

  me: () =>
    apiFetch('/api/auth/me'),
};

export const profileApi = {
  submitOnboarding: (formData) =>
    apiFetch('/api/profile/onboarding', { method: 'POST', body: formData }),
};

export const planApi = {
  getPlan: () =>
    apiFetch('/api/plan', { method: 'GET' }),
  generatePlan: () =>
    apiFetch('/api/plan/generate', { method: 'POST' }),
};

export const chatApi = {
  getHistory: () =>
    apiFetch('/api/chat', { method: 'GET' }),
  sendMessage: (message) =>
    apiFetch('/api/chat/message', { method: 'POST', body: JSON.stringify({ message }) }),
};

export const progressApi = {
  getLogs: () =>
    apiFetch('/api/progress', { method: 'GET' }),
  logProgress: (data) =>
    apiFetch('/api/progress', { method: 'POST', body: JSON.stringify(data) }),
};

export const adminApi = {
  getStats: () => apiFetch('/api/admin/stats', { method: 'GET' }),
  getUsers: () => apiFetch('/api/admin/users', { method: 'GET' }),
  getPlans: () => apiFetch('/api/admin/plans', { method: 'GET' }),
  getChats: () => apiFetch('/api/admin/chats', { method: 'GET' }),
};

// ── Direct backend calls (used by server-side Route Handlers only) ────────────

export const backendFetch = (path, options = {}) =>
  fetch(`${BACKEND_URL}${path}`, {
    headers: { 'Content-Type': 'application/json', ...options.headers },
    ...options,
  });
