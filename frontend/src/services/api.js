const API_BASE = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '');
const TOKEN_KEY = 'glowskin_admin_token';

export function getAuthToken() {
  try {
    return window.localStorage.getItem(TOKEN_KEY) || '';
  } catch {
    return '';
  }
}

export function setAuthToken(token) {
  try {
    if (token) {
      window.localStorage.setItem(TOKEN_KEY, token);
    } else {
      window.localStorage.removeItem(TOKEN_KEY);
    }
  } catch {
    // Ignore storage errors
  }
}

export function resolveMediaUrl(url) {
  if (!url) return '';
  if (url.startsWith('http://') || url.startsWith('https://') || url.startsWith('data:')) {
    return url;
  }
  return `${API_BASE}${url}`;
}

async function request(path, options = {}) {
  const token = getAuthToken();
  const isFormData = options.body instanceof FormData;
  const headers = {
    ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  };

  let response;
  try {
    response = await fetch(`${API_BASE}${path}`, {
      ...options,
      headers,
    });
  } catch {
    throw new Error('Unable to reach the GlowSkin API server. Make sure the backend is running.');
  }

  let data = null;
  const text = await response.text();
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = { detail: text };
    }
  }

  if (!response.ok) {
    if (response.status === 502 || response.status === 504) {
      const error = new Error(
        'Backend API is not running on http://127.0.0.1:8000. Start the FastAPI server and MongoDB, then try again.',
      );
      error.status = response.status;
      throw error;
    }
    const message =
      (typeof data?.detail === 'string' && data.detail) ||
      (Array.isArray(data?.detail) && data.detail[0]?.msg) ||
      `Request failed (${response.status})`;
    const error = new Error(message);
    error.status = response.status;
    throw error;
  }

  return data;
}

export const api = {
  // Public
  health: () => request('/api/health'),
  getProducts: () => request('/api/products'),
  getArticles: () => request('/api/articles'),
  getCategories: () => request('/api/categories'),
  getIngredients: () => request('/api/ingredients'),
  getApprovedKnowledge: () => request('/api/knowledge'),
  getSettings: () => request('/api/settings'),
  submitReview: (productId, payload) =>
    request(`/api/products/${productId}/reviews`, {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  // Auth (User & Admin)
  registerUser: (name, email, password) =>
    request('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify({ name, email, password }),
    }),
  loginUser: (email, password) =>
    request('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),
  adminLogin: (email, password) =>
    request('/api/auth/admin/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),
  askAssistant: (question, skinProfile = null) =>
    request('/api/assistant/chat', {
      method: 'POST',
      body: JSON.stringify({ question, skinProfile }),
    }),
  getMe: () => request('/api/auth/me'),
  logout: () => request('/api/auth/logout', { method: 'POST' }),

  // Uploads
  uploadImage: (file) => {
    const formData = new FormData();
    formData.append('file', file);
    return request('/api/uploads/image', {
      method: 'POST',
      body: formData,
    });
  },

  // Admin Analytics
  adminAnalytics: () => request('/api/admin/analytics'),

  // Admin Products
  adminListProducts: (q = '') =>
    request(`/api/admin/products${q ? `?q=${encodeURIComponent(q)}` : ''}`),
  adminCreateProduct: (payload) =>
    request('/api/admin/products', { method: 'POST', body: JSON.stringify(payload) }),
  adminUpdateProduct: (id, payload) =>
    request(`/api/admin/products/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  adminDeleteProduct: (id) =>
    request(`/api/admin/products/${id}`, { method: 'DELETE' }),

  // Admin Categories
  adminListCategories: () => request('/api/admin/categories'),
  adminCreateCategory: (payload) =>
    request('/api/admin/categories', { method: 'POST', body: JSON.stringify(payload) }),
  adminUpdateCategory: (id, payload) =>
    request(`/api/admin/categories/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  adminDeleteCategory: (id) =>
    request(`/api/admin/categories/${id}`, { method: 'DELETE' }),

  // Admin Ingredients
  adminListIngredients: (q = '') =>
    request(`/api/admin/ingredients${q ? `?q=${encodeURIComponent(q)}` : ''}`),
  adminCreateIngredient: (payload) =>
    request('/api/admin/ingredients', { method: 'POST', body: JSON.stringify(payload) }),
  adminUpdateIngredient: (id, payload) =>
    request(`/api/admin/ingredients/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  adminDeleteIngredient: (id) =>
    request(`/api/admin/ingredients/${id}`, { method: 'DELETE' }),

  // Admin Articles
  adminListArticles: (q = '') =>
    request(`/api/admin/articles${q ? `?q=${encodeURIComponent(q)}` : ''}`),
  adminCreateArticle: (payload) =>
    request('/api/admin/articles', { method: 'POST', body: JSON.stringify(payload) }),
  adminUpdateArticle: (id, payload) =>
    request(`/api/admin/articles/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  adminDeleteArticle: (id) =>
    request(`/api/admin/articles/${id}`, { method: 'DELETE' }),

  // Admin Users
  adminListUsers: (q = '') =>
    request(`/api/admin/users${q ? `?q=${encodeURIComponent(q)}` : ''}`),
  adminUpdateUser: (id, payload) =>
    request(`/api/admin/users/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),

  // Admin Reviews
  adminListReviews: (statusFilter = '') =>
    request(`/api/admin/reviews${statusFilter ? `?status_filter=${statusFilter}` : ''}`),
  adminUpdateReview: (id, approved) =>
    request(`/api/admin/reviews/${id}`, {
      method: 'PUT',
      body: JSON.stringify({ approved }),
    }),
  adminDeleteReview: (id) =>
    request(`/api/admin/reviews/${id}`, { method: 'DELETE' }),

  // Admin AI Knowledge Base
  adminListKnowledge: (q = '') =>
    request(`/api/admin/knowledge${q ? `?q=${encodeURIComponent(q)}` : ''}`),
  adminCreateKnowledge: (payload) =>
    request('/api/admin/knowledge', { method: 'POST', body: JSON.stringify(payload) }),
  adminUpdateKnowledge: (id, payload) =>
    request(`/api/admin/knowledge/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  adminDeleteKnowledge: (id) =>
    request(`/api/admin/knowledge/${id}`, { method: 'DELETE' }),

  // Admin Settings
  adminGetSettings: () => request('/api/admin/settings'),
  adminUpdateSettings: (payload) =>
    request('/api/admin/settings', { method: 'PUT', body: JSON.stringify(payload) }),
};
