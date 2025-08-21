import axios from 'axios';

const API_URL = 'http://localhost:5000/api';

export const registerUser = (userData) =>
  axios.post(`${API_URL}/users/register`, userData);

export const loginUser = (userData) =>
  axios.post(`${API_URL}/users/login`, userData);

export const getAuthHeaders = () => {
  const token = localStorage.getItem('token');
  return token ? { Authorization: `Bearer ${token}` } : {};
};

// Example usage:
export const logMood = (moodData) =>
  axios.post(`${API_URL}/moods/log`, moodData, { headers: getAuthHeaders() });

export const getMoods = () =>
  axios.get(`${API_URL}/moods`, { headers: getAuthHeaders() });

// ...existing imports and helpers
export const createTodo = (todoData) =>
  axios.post(`${API_URL}/todos`, todoData, { headers: getAuthHeaders() });

export const getTodos = () =>
  axios.get(`${API_URL}/todos`, { headers: getAuthHeaders() });

export const updateTodo = (id, updates) =>
  axios.put(`${API_URL}/todos/${id}`, updates, { headers: getAuthHeaders() });

export const deleteTodo = (id) =>
  axios.delete(`${API_URL}/todos/${id}`, { headers: getAuthHeaders() });

// ...existing imports and helpers
export const createGoal = (goalData) =>
  axios.post(`${API_URL}/goals`, goalData, { headers: getAuthHeaders() });

export const getGoals = () =>
  axios.get(`${API_URL}/goals`, { headers: getAuthHeaders() });

export const updateGoal = (id, updates) =>
  axios.put(`${API_URL}/goals/${id}`, updates, { headers: getAuthHeaders() });

export const deleteGoal = (id) =>
  axios.delete(`${API_URL}/goals/${id}`, { headers: getAuthHeaders() });