import api from './axiosInstance';

export function signupUser(data) {
  return api.post('/api/v1/user/signup', data);
}

export function loginUser(data) {
  return api.post('/api/v1/user/login', data);
}