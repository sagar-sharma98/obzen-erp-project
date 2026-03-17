import api from "./axios";

export const loginUser = async (payload) => {
  const response = await api.post("/auth/login", payload);
  return response.data;
};

export const registerUser = async (payload) => {
  const response = await api.post("/auth/register", payload);
  return response.data;
};

export const fetchPublicCompanies = async () => {
  const response = await api.get("/auth/register/companies");
  return response.data;
};

export const getProfile = async (token) => {
  const config = token
    ? {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    : undefined;

  const response = await api.get("/auth/me", config);
  return response.data;
};
