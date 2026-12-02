import apiClient from './client';

export async function getReadings() {
  const response = await apiClient.get('/readings');
  return response.data;
}

export async function getReadingById(id) {
  const response = await apiClient.get(`/readings/${id}`);
  return response.data;
}

export async function createReading(payload) {
  const response = await apiClient.post('/readings', payload);
  return response.data;
}

export async function updateReading(id, payload) {
  const response = await apiClient.put(`/readings/${id}`, payload);
  return response.data;
}

export async function deleteReading(id) {
  const response = await apiClient.delete(`/readings/${id}`);
  return response.data;
}