
const API_URL = 'http://localhost:5000/api';

export const apiFetch = (
  endpoint: string,
  options: RequestInit = {}
) => {
  const token = localStorage.getItem('adminToken');

  const headers = new Headers(options.headers);

  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  return fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers,
  });
};
