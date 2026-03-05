const BASE = '/api';

async function get(path) {
  const res = await fetch(`${BASE}${path}`);
  if (!res.ok) throw new Error(`API error ${res.status}: ${path}`);
  return res.json();
}

export const api = {
  health: () => get('/health'),
  summary: () => get('/summary'),
  containers: (all = true) => get(`/containers?all=${all}`),
  container: (id) => get(`/containers/${id}`),
  containerLogs: (id, tail = 100) => get(`/containers/${id}/logs?tail=${tail}`),
  containerStats: (id) => get(`/containers/${id}/stats`),
  images: () => get('/images'),
  compose: () => get('/compose'),
};
