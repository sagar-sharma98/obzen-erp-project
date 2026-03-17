export const formatDate = (value) => {
  if (!value) return "-";
  return new Date(value).toLocaleDateString();
};

export const formatCurrency = (value) => {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(Number(value || 0));
};

export const toInputDate = (value) => {
  if (!value) return "";
  return new Date(value).toISOString().split("T")[0];
};

export const getDefaultRouteByRole = (role) => {
  if (role === "SUPER_ADMIN") return "/super-admin/dashboard";
  if (role === "COMPANY_ADMIN") return "/admin/dashboard";
  return "/employee/dashboard";
};
