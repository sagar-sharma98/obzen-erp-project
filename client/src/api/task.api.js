import api from "./axios";

export const createTask = async (payload) => {
  const response = await api.post("/tasks", payload);
  return response.data;
};

export const fetchTasks = async (params = {}) => {
  const response = await api.get("/tasks", { params });
  return response.data;
};

export const fetchMyTasks = async () => {
  const response = await api.get("/tasks/my");
  return response.data;
};

export const updateTask = async (id, payload) => {
  const response = await api.put(`/tasks/${id}`, payload);
  return response.data;
};

export const deleteTask = async (id) => {
  const response = await api.delete(`/tasks/${id}`);
  return response.data;
};

export const updateTaskStatus = async (id, payload) => {
  const response = await api.patch(`/tasks/${id}/status`, payload);
  return response.data;
};
