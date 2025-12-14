const API_BASE = process.env.NEXT_PUBLIC_API_BASE || 'http://localhost:4000';

const request = async (path, { method = 'GET', body, token } = {}) => {
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(`${API_BASE}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  if (!res.ok) {
    let message = 'Request failed';
    try {
      const data = await res.json();
      message = data.error || data.message || message;
    } catch (e) {
      // ignore
    }
    throw new Error(message);
  }

  return res.json();
};

export const api = {
  signup: (payload) => request('/auth/signup', { method: 'POST', body: payload }),
  login: (payload) => request('/auth/login', { method: 'POST', body: payload }),
  feed: (token) => request('/feed', { token }),
  createPost: (payload, token) => request('/posts', { method: 'POST', body: payload, token }),
  getPost: (id, token) => request(`/posts/${id}`, { token }),
  likePost: (id, token) => request(`/posts/${id}/likes`, { method: 'POST', token }),
  unlikePost: (id, token) => request(`/posts/${id}/likes`, { method: 'DELETE', token }),
  addComment: (id, payload, token) => request(`/posts/${id}/comments`, { method: 'POST', body: payload, token }),
  follow: (id, token) => request(`/follows/${id}`, { method: 'POST', token }),
  unfollow: (id, token) => request(`/follows/${id}`, { method: 'DELETE', token }),
  getProfile: (id, token) => request(`/users/${id}`, { token }),
  searchUsers: (query, token) => request(`/users/search?q=${encodeURIComponent(query)}`, { token }),
};
