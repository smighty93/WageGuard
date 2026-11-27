const TOKEN_KEY = 'wageguard_token';

export function getStoredToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function setStoredToken(token) {
  localStorage.setItem(TOKEN_KEY, token);
}

export function clearStoredToken() {
  localStorage.removeItem(TOKEN_KEY);
}

export async function apiRequest(path, options = {}) {
  const token = getStoredToken();
  const headers = {
    'Content-Type': 'application/json',
    ...options.headers,
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(path, {
    ...options,
    headers,
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const fallbackMessage =
      response.status >= 502 && response.status <= 504
        ? 'Backend server is unavailable. Make sure the server is running on port 5000.'
        : `Request failed (${response.status})`;
    const error = new Error(data.message || fallbackMessage);
    error.status = response.status;
    throw error;
  }

  return data;
}

export function registerUser(payload) {
  return apiRequest('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function loginUser(payload) {
  return apiRequest('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function fetchCurrentUser() {
  return apiRequest('/api/auth/me');
}

export function fetchHealth() {
  return apiRequest('/api/health');
}

export function createWorkLog(payload) {
  return apiRequest('/api/logs', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function fetchWorkLogs() {
  return apiRequest('/api/logs');
}
