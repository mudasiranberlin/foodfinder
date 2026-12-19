const API_BASE = import.meta.env.VITE_API_URL || '';

function getToken() {
  return localStorage.getItem('ff_token');
}

export function setToken(token) {
  if (token) localStorage.setItem('ff_token', token);
  else localStorage.removeItem('ff_token');
}

export async function api(path, options = {}) {
  const headers = { ...(options.headers || {}) };
  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;
  if (!(options.body instanceof FormData)) {
    headers['Content-Type'] = headers['Content-Type'] || 'application/json';
  }
  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data.message || 'Request failed');
    err.status = res.status;
    err.data = data;
    throw err;
  }
  return data;
}

export const authApi = {
  register: (body) => api('/api/auth/register', { method: 'POST', body: JSON.stringify(body) }),
  login: (body) => api('/api/auth/login', { method: 'POST', body: JSON.stringify(body) }),
  adminLogin: (body) => api('/api/auth/admin/login', { method: 'POST', body: JSON.stringify(body) }),
  me: () => api('/api/auth/me'),
};

export const foodApi = {
  list: (params = {}) => {
    const q = new URLSearchParams(params).toString();
    return api(`/api/foods?${q}`);
  },
  get: (id, params = {}) => {
    const q = new URLSearchParams(params).toString();
    return api(`/api/foods/${id}?${q}`);
  },
  create: (formData) => api('/api/foods', { method: 'POST', body: formData }),
  update: (id, formData) => api(`/api/foods/${id}`, { method: 'PUT', body: formData }),
  delete: (id) => api(`/api/foods/${id}`, { method: 'DELETE' }),
  approve: (id) => api(`/api/foods/${id}/approve`, { method: 'PUT' }),
  reject: (id) => api(`/api/foods/${id}/reject`, { method: 'PUT' }),
  categories: () => api('/api/foods/categories'),
};

export const reviewApi = {
  list: (foodId) => api(`/api/foods/${foodId}/reviews`),
  create: (foodId, body) =>
    api(`/api/foods/${foodId}/reviews`, { method: 'POST', body: JSON.stringify(body) }),
  delete: (id) => api(`/api/reviews/${id}`, { method: 'DELETE' }),
  adminList: (params = {}) => {
    const q = new URLSearchParams(params).toString();
    return api(`/api/admin/reviews?${q}`);
  },
};

export const adminApi = {
  dashboard: () => api('/api/admin/dashboard'),
  users: () => api('/api/admin/users'),
  updateUser: (id, body) =>
    api(`/api/admin/users/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
  deleteUser: (id) => api(`/api/admin/users/${id}`, { method: 'DELETE' }),
  promotions: (params = {}) => {
    const q = new URLSearchParams(params).toString();
    return api(`/api/admin/promotions?${q}`);
  },
  createPromo: (formData) => api('/api/admin/promotions', { method: 'POST', body: formData }),
  updatePromo: (id, formData) =>
    api(`/api/admin/promotions/${id}`, { method: 'PUT', body: formData }),
  deletePromo: (id) => api(`/api/admin/promotions/${id}`, { method: 'DELETE' }),
};

export const promoApi = {
  list: () => api('/api/promotions'),
};

export function imgUrl(path) {
  if (!path) return '';
  if (path.startsWith('data:') || path.startsWith('http')) return path;
  return `${API_BASE}${path}`;
}
