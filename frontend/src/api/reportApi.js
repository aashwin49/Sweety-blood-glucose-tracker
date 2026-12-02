import apiClient from './client';

export async function getDailyReport(date) {
  const response = await apiClient.get('/reports/daily', { params: { date } });
  return response.data;
}

export async function getMonthToDateReport(date) {
  const response = await apiClient.get('/reports/month-to-date', { params: { date } });
  return response.data;
}

export async function getMonthlyReport(date) {
  const response = await apiClient.get('/reports/monthly', { params: { date } });
  return response.data;
}