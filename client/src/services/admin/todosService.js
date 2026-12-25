import axios from "axios";
import { API_URL } from "@/constants/API";

// Get all to-dos
export async function fetchTodos() {
  const res = await axios({ url: API_URL.GET_TODOS.url, method: API_URL.GET_TODOS.type });
  return res.data;
}

// Create a to-do
export async function createTodo(label) {
  const res = await axios({ url: API_URL.CREATE_TODO.url, method: API_URL.CREATE_TODO.type, data: { label } });
  return res.data;
}

// Update a to-do's text
export async function updateTodo(id, label) {
  const res = await axios({ url: `${API_URL.UPDATE_TODO.url}/${id}`, method: API_URL.UPDATE_TODO.type, data: { label } });
  return res.data;
}

// Mark a to-do done or pending
export async function updateTodoDone(id, done) {
  const res = await axios({ url: `${API_URL.UPDATE_TODO_DONE.url}/${id}/done`, method: API_URL.UPDATE_TODO_DONE.type, data: { done } });
  return res.data;
}

// Delete a to-do
export async function deleteTodo(id) {
  const res = await axios({ url: `${API_URL.DELETE_TODO.url}/${id}`, method: API_URL.DELETE_TODO.type });
  return res.data;
}
