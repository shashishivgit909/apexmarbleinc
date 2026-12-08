const API_BASE = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/+$/, '');
const TOKEN_STORAGE_KEY = 'apx_admin_jwt_token';

export function getStoredToken() {
  try {
    return localStorage.getItem(TOKEN_STORAGE_KEY) || '';
  } catch {
    return '';
  }
}

export function setStoredToken(token) {
  try {
    if (token) {
      localStorage.setItem(TOKEN_STORAGE_KEY, token);
    } else {
      localStorage.removeItem(TOKEN_STORAGE_KEY);
    }
  } catch {
    // ignore storage errors
  }
}

async function apiRequest(endpoint, options = {}) {
  const token = getStoredToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {})
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers
  });

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    const error = new Error(data.error || `Request failed with status ${res.status}`);
    error.status = res.status;
    error.data = data;
    throw error;
  }

  return data;
}

export const authApi = {
  async login(email, password) {
    const data = await apiRequest('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password })
    });
    if (data.token) {
      setStoredToken(data.token);
    }
    return data;
  },

  async verify() {
    return apiRequest('/api/auth/verify');
  },

  async logout() {
    try {
      await apiRequest('/api/auth/logout', { method: 'POST' });
    } finally {
      setStoredToken('');
    }
  }
};

export const materialsApi = {
  async getHealth() {
    return apiRequest('/api/health');
  },

  async list(params = {}) {
    const query = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '' && value !== 'all') {
        query.set(key, String(value));
      }
    });
    const qs = query.toString();
    return apiRequest(`/api/materials${qs ? `?${qs}` : ''}`);
  },

  async getStats() {
    return apiRequest('/api/materials/stats');
  },

  async getById(id) {
    return apiRequest(`/api/materials/${encodeURIComponent(id)}`);
  },

  async create(payload) {
    return apiRequest('/api/materials', {
      method: 'POST',
      body: JSON.stringify(payload)
    });
  },

  async update(id, payload) {
    return apiRequest(`/api/materials/${encodeURIComponent(id)}`, {
      method: 'PUT',
      body: JSON.stringify(payload)
    });
  },

  async remove(id) {
    return apiRequest(`/api/materials/${encodeURIComponent(id)}`, {
      method: 'DELETE'
    });
  },

  async reseed() {
    return apiRequest('/api/materials/seed', {
      method: 'POST'
    });
  }
};
