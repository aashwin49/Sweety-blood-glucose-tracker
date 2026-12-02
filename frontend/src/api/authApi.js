import apiClient from './client';

export async function registerUser({ name, email, password }) {
  const response = await apiClient.post('/auth/register', {
    name,
    email,
    password,
  });
  return response.data;
}

export async function loginUser({ email, password }) {
  const response = await apiClient.post('/auth/login', {
    email,
    password,
  });
  return response.data;
}

export async function getCurrentUser() {
  const response = await apiClient.get('/auth/me');
  return response.data;
}

export async function logoutUser(refreshToken) {
  const response = await apiClient.post('/auth/logout', { refreshToken });
  return response.data;
}