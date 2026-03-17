import api from "./axios";

export const generatePayslip = async (payload) => {
  const response = await api.post("/payroll/generate", payload);
  return response.data;
};

export const fetchPayslips = async (params = {}) => {
  const response = await api.get("/payroll/payslips", { params });
  return response.data;
};

export const downloadPayslipPdf = async (id) => {
  const response = await api.get(`/payroll/payslips/${id}/pdf`, {
    responseType: "blob",
  });
  return response.data;
};
