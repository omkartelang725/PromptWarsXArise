const API_BASE = import.meta.env.VITE_API_BASE || 'http://127.0.0.1:5000/api';

class ApiClient {
  getToken() {
    return localStorage.getItem('mm_token') || '';
  }

  setToken(token) {
    if (token) {
      localStorage.setItem('mm_token', token);
    } else {
      localStorage.removeItem('mm_token');
    }
  }

  async request(path, options = {}) {
    const headers = {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    };
    const token = this.getToken();
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }

    const res = await fetch(`${API_BASE}${path}`, {
      ...options,
      headers,
    });

    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      const err = new Error(data.error || `Request failed (${res.status})`);
      err.status = res.status;
      throw err;
    }
    return data;
  }

  get(path) {
    return this.request(path, { method: 'GET' });
  }

  post(path, body) {
    return this.request(path, {
      method: 'POST',
      body: JSON.stringify(body || {}),
    });
  }

  put(path, body) {
    return this.request(path, {
      method: 'PUT',
      body: JSON.stringify(body || {}),
    });
  }

  patch(path, body) {
    return this.request(path, {
      method: 'PATCH',
      body: JSON.stringify(body || {}),
    });
  }

  del(path) {
    return this.request(path, { method: 'DELETE' });
  }
}

export const api = new ApiClient();
