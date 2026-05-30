import axiosInstance from './axiosInstance';

export function getTransactions(params) {
  return axiosInstance.get('/transactions', { params });
}

export function getTransaction(id) {
  return axiosInstance.get(`/transactions/${id}`);
}

export function createTransaction(data) {
  return axiosInstance.post('/transactions', data);
}

export function updateTransaction(id, data) {
  return axiosInstance.patch(`/transactions/${id}`, data);
}

export function deleteTransaction(id) {
  return axiosInstance.delete(`/transactions/${id}`);
}
