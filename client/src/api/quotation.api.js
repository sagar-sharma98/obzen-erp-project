import api from "./axios";

export const createQuotation = async (payload) => {
  const response = await api.post("/quotations", payload);
  return response.data;
};

export const fetchQuotations = async () => {
  const response = await api.get("/quotations");
  return response.data;
};

export const updateQuotation = async (id, payload) => {
  const response = await api.put(`/quotations/${id}`, payload);
  return response.data;
};

export const deleteQuotation = async (id) => {
  const response = await api.delete(`/quotations/${id}`);
  return response.data;
};

export const downloadQuotationPdf = async (id) => {
  const response = await api.get(`/quotations/${id}/pdf`, { responseType: "blob" });
  return response.data;
};

export const sendQuotationEmail = async (id, payload) => {
  const response = await api.post(`/quotations/${id}/send-email`, payload);
  return response.data;
};
