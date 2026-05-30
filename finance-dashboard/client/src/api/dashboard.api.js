import axiosInstance from './axiosInstance';

export function getOverview(params) {
  return axiosInstance.get('/dashboard/overview', { params });
}

export function getSummary(params) {
  return axiosInstance.get('/dashboard/summary', { params });
}

export function getCategories(params) {
  return axiosInstance.get('/dashboard/categories', { params });
}

export function getMonthlyTrends(params) {
  return axiosInstance.get('/dashboard/trends/monthly', { params });
}

export function getWeeklyTrends(params) {
  return axiosInstance.get('/dashboard/trends/weekly', { params });
}

export function getRecentActivity(limit) {
  return axiosInstance.get('/dashboard/recent', { params: { limit } });
}
