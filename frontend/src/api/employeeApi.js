import api from './axiosInstance';

export function getEmployees() {
  return api.get('/api/v1/emp/employees');
}

export function searchEmployees(params) {
  return api.get('/api/v1/emp/employees/search', { params: params });
}

export function getEmployee(id) {
  return api.get('/api/v1/emp/employees/' + id);
}

export function createEmployee(formData) {
  return api.post('/api/v1/emp/employees', formData);
}

export function updateEmployee(id, formData) {
  return api.put('/api/v1/emp/employees/' + id, formData);
}

export function deleteEmployee(id) {
  return api.delete('/api/v1/emp/employees', { params: { eid: id } });
}