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
        ? 'Backend server is unavailable. Make sure the server is running.'
        : `Request failed (${response.status})`;
    const error = new Error(data.message || fallbackMessage);
    error.status = response.status;
    throw error;
  }

  return data;
}

// Auth APIs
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

export function updateUserProfile(payload) {
  return apiRequest('/api/auth/profile', {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
}

export function changeUserPin(payload) {
  return apiRequest('/api/auth/pin', {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
}

export function fetchHealth() {
  return apiRequest('/api/health');
}

// Work Log APIs
export function createWorkLog(payload) {
  return apiRequest('/api/logs', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function fetchWorkLogs(filters = {}) {
  const params = new URLSearchParams();
  if (filters.startDate) params.append('startDate', filters.startDate);
  if (filters.endDate) params.append('endDate', filters.endDate);
  if (filters.contractor) params.append('contractor', filters.contractor);
  if (filters.status && filters.status !== 'all') params.append('status', filters.status);
  if (filters.search) params.append('search', filters.search);

  const query = params.toString();
  return apiRequest(`/api/logs${query ? `?${query}` : ''}`);
}

export function fetchWorkLogById(id) {
  return apiRequest(`/api/logs/${id}`);
}

export function updateWorkLog(id, payload) {
  return apiRequest(`/api/logs/${id}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
}

export function deleteWorkLog(id) {
  return apiRequest(`/api/logs/${id}`, {
    method: 'DELETE',
  });
}

// Payment APIs
export function addWorkLogPayment(logId, payload) {
  return apiRequest(`/api/logs/${logId}/payments`, {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function deleteWorkLogPayment(logId, paymentId) {
  return apiRequest(`/api/logs/${logId}/payments/${paymentId}`, {
    method: 'DELETE',
  });
}

export function fetchAllPayments() {
  return apiRequest('/api/logs/payments/all');
}

// Benchmark APIs
export function fetchWageBenchmarks(params = {}) {
  const sp = new URLSearchParams(params).toString();
  return apiRequest(`/api/benchmarks${sp ? `?${sp}` : ''}`);
}

export function fetchWageComparison(params = {}) {
  const sp = new URLSearchParams(params).toString();
  return apiRequest(`/api/benchmarks/compare${sp ? `?${sp}` : ''}`);
}

export function calculateCustomWage(payload) {
  return apiRequest('/api/benchmarks/calculate', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

// Insight APIs
export function fetchWagePatterns() {
  return apiRequest('/api/insights/patterns');
}

export function fetchContractorInsights() {
  return apiRequest('/api/insights/contractors');
}

// Labour Rights API
export function fetchLabourRights(params = {}) {
  const sp = new URLSearchParams(params).toString();
  return apiRequest(`/api/rights${sp ? `?${sp}` : ''}`);
}
