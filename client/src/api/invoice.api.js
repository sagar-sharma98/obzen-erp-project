import api from "./axios";

export const createInvoice = async (payload) => {
  const response = await api.post("/invoices", payload);
  return response.data;
};

export const fetchInvoices = async () => {
  const response = await api.get("/invoices");
  return response.data;
};

export const updateInvoice = async (id, payload) => {
  const response = await api.put(`/invoices/${id}`, payload);
  return response.data;
};

export const deleteInvoice = async (id) => {
  const response = await api.delete(`/invoices/${id}`);
  return response.data;
};

export const downloadInvoicePdf = async (id) => {
  const response = await api.get(`/invoices/${id}/pdf`, { responseType: "blob" });
  return response.data;
};

export const sendInvoiceEmail = async (id, payload) => {
  const response = await api.post(`/invoices/${id}/send-email`, payload);
  return response.data;
};
