async function request(url, options = {}) {
  const res = await fetch(url, {
    headers: {
      ...(options.body instanceof FormData ? {} : { 'Content-Type': 'application/json' }),
      ...(options.headers || {}),
    },
    ...options,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const error = new Error(data.error || `Request failed (${res.status})`);
    error.status = res.status;
    error.data = data;
    throw error;
  }
  return data;
}

export const api = {
  getDashboard: () => request('/api/dashboard'),
  getDemoSamples: () => request('/api/demo-samples'),

  getMeetings: (search = '') => {
    const q = search ? `?search=${encodeURIComponent(search)}` : '';
    return request(`/api/meetings${q}`);
  },
  getMeeting: (id) => request(`/api/meetings/${encodeURIComponent(id)}`),
  analyzeMeeting: (payload) =>
    request('/api/meetings/analyze', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  deleteMeeting: (id) =>
    request(`/api/meetings/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    }),
  uploadTranscriptFile: (file) => {
    const formData = new FormData();
    formData.append('file', file);
    return request('/api/upload-transcript', {
      method: 'POST',
      body: formData,
    });
  },

  getActionItems: (filters = {}) => {
    const params = new URLSearchParams();
    if (filters.status && filters.status !== 'All') params.set('status', filters.status);
    if (filters.priority && filters.priority !== 'All') params.set('priority', filters.priority);
    if (filters.assignee && filters.assignee !== 'All') params.set('assignee', filters.assignee);
    if (filters.search) params.set('search', filters.search);
    const qs = params.toString();
    return request(`/api/action-items${qs ? `?${qs}` : ''}`);
  },
  createActionItem: (payload) =>
    request('/api/action-items', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  updateActionItem: (id, payload) =>
    request(`/api/action-items/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),
  deleteActionItem: (id) =>
    request(`/api/action-items/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    }),

  getSettings: () => request('/api/settings'),
  updateSettings: (payload) =>
    request('/api/settings', {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),
  testConnection: () =>
    request('/api/settings/test-connection', {
      method: 'POST',
    }),
};
