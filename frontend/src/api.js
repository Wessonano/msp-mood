const API_BASE = import.meta.env.DEV ? '' : '';

export const api = {
  async getMoods(days = 30) {
    const res = await fetch(`${API_BASE}/api/mood?days=${days}`);
    return res.json();
  },

  async postMood(data) {
    const res = await fetch(`${API_BASE}/api/mood`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    return res.json();
  },

  async getTasks() {
    const res = await fetch(`${API_BASE}/api/msp/tasks`);
    return res.json();
  },

  async createTask(data) {
    const res = await fetch(`${API_BASE}/api/msp/tasks`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    return res.json();
  },

  async updateTask(id, data) {
    const res = await fetch(`${API_BASE}/api/msp/tasks/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    return res.json();
  },

  async deleteTask(id) {
    const res = await fetch(`${API_BASE}/api/msp/tasks/${id}`, {
      method: 'DELETE',
    });
    return res.json();
  },

  async getProfile() {
    const res = await fetch(`${API_BASE}/api/msp/profile`);
    return res.json();
  },

  async updateProfile(data) {
    const res = await fetch(`${API_BASE}/api/msp/profile`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    return res.json();
  },

  async getDashboard() {
    const res = await fetch(`${API_BASE}/api/dashboard`);
    return res.json();
  },
};
