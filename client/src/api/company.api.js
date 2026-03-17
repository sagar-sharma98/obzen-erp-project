import api from "./axios";

export const createCompany = async (payload) => {
  const response = await api.post("/companies", payload);
  return response.data;
};

export const fetchCompanies = async (params = {}) => {
  const response = await api.get("/companies", { params });
  return response.data;
};

export const fetchCompanyStats = async (id) => {
  const response = await api.get(`/companies/${id}/stats`);
  return response.data;
};
