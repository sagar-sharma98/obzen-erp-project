import api from "./axios";

export const markAttendance = async (payload) => {
  const response = await api.post("/attendance", payload);
  return response.data;
};

export const fetchAttendance = async (params = {}) => {
  const response = await api.get("/attendance", { params });
  return response.data;
};

export const fetchAttendanceReport = async (params = {}) => {
  const response = await api.get("/attendance/report", { params });
  return response.data;
};
