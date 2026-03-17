import {
  Building2,
  ChartColumn,
  ClipboardCheck,
  FileSpreadsheet,
  FileText,
  LayoutDashboard,
  Receipt,
  Target,
  Users,
} from "lucide-react";

export const ROLES = {
  SUPER_ADMIN: "SUPER_ADMIN",
  COMPANY_ADMIN: "COMPANY_ADMIN",
  EMPLOYEE: "EMPLOYEE",
};

export const sidebarConfig = {
  [ROLES.SUPER_ADMIN]: [
    { label: "Dashboard", path: "/super-admin/dashboard", icon: LayoutDashboard },
    { label: "Companies", path: "/super-admin/companies", icon: Building2 },
    { label: "Create Company", path: "/super-admin/companies/new", icon: ChartColumn },
  ],
  [ROLES.COMPANY_ADMIN]: [
    { label: "Dashboard", path: "/admin/dashboard", icon: LayoutDashboard },
    { label: "Employees", path: "/admin/employees", icon: Users },
    { label: "Attendance", path: "/admin/attendance", icon: ClipboardCheck },
    { label: "Payroll", path: "/admin/payroll", icon: FileSpreadsheet },
    { label: "Tasks", path: "/admin/tasks", icon: Target },
    { label: "Leads", path: "/admin/leads", icon: ChartColumn },
    { label: "Quotations", path: "/admin/quotations", icon: FileText },
    { label: "Invoices", path: "/admin/invoices", icon: Receipt },
  ],
  [ROLES.EMPLOYEE]: [
    { label: "Dashboard", path: "/employee/dashboard", icon: LayoutDashboard },
    { label: "My Tasks", path: "/employee/tasks", icon: Target },
  ],
};

export const attendanceStatusOptions = ["Present", "Absent", "Leave"];
export const employeeStatusOptions = ["Active", "Inactive"];
export const taskStatusOptions = ["Pending", "In Progress", "Completed"];
export const taskPriorityOptions = ["Low", "Medium", "High"];
export const leadStatusOptions = ["New", "Contacted", "Negotiation", "Closed", "Lost"];
export const quotationStatusOptions = ["Draft", "Sent", "Accepted", "Rejected"];
export const paymentStatusOptions = ["Pending", "Paid", "Partially Paid"];
