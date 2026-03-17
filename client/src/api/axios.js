import axios from "axios";
import { getActiveAccountId, getSavedAccounts } from "../utils/authStorage";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:5000/api",
});

api.interceptors.request.use((config) => {
  const activeAccountId = getActiveAccountId();
  const activeAccount = getSavedAccounts().find((account) => account.accountId === activeAccountId);

  if (activeAccount?.token && !config.headers.Authorization) {
    config.headers.Authorization = `Bearer ${activeAccount.token}`;
  }

  return config;
});

export default api;
