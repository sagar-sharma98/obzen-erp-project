const ROLES = {
  SUPER_ADMIN: "SUPER_ADMIN",
  COMPANY_ADMIN: "COMPANY_ADMIN",
  EMPLOYEE: "EMPLOYEE",
};

const ATTENDANCE_STATUS = ["Present", "Absent", "Leave"];
const EMPLOYEE_STATUS = ["Active", "Inactive"];
const TASK_PRIORITY = ["Low", "Medium", "High"];
const TASK_STATUS = ["Pending", "In Progress", "Completed"];
const LEAD_STATUS = ["New", "Contacted", "Negotiation", "Closed", "Lost"];
const QUOTATION_STATUS = ["Draft", "Sent", "Accepted", "Rejected"];
const PAYMENT_STATUS = ["Pending", "Paid", "Partially Paid"];

module.exports = {
  ROLES,
  ATTENDANCE_STATUS,
  EMPLOYEE_STATUS,
  TASK_PRIORITY,
  TASK_STATUS,
  LEAD_STATUS,
  QUOTATION_STATUS,
  PAYMENT_STATUS,
};
