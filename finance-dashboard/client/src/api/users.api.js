import axiosInstance from './axiosInstance';

export function getUsers(params) {
  return axiosInstance.get('/users', { params });
}

export function getUser(id) {
  return axiosInstance.get(`/users/${id}`);
}

export function createUser(data) {
  return axiosInstance.post('/users', data);
}

export function updateUser(id, data) {
  return axiosInstance.patch(`/users/${id}`, data);
}

export function deleteUser(id) {
  return axiosInstance.delete(`/users/${id}`);
}
