import { Navigate, Route, Routes } from "react-router-dom";
import ProtectedRoute from "./components/common/ProtectedRoute";
import LoginPage from "./pages/auth/LoginPage";
import SuperAdminDashboardPage from "./pages/super-admin/DashboardPage";
import CompaniesPage from "./pages/super-admin/CompaniesPage";
import CompanyCreatePage from "./pages/super-admin/CompanyCreatePage";
import CompanyAdminDashboardPage from "./pages/company-admin/DashboardPage";
import EmployeesPage from "./pages/company-admin/EmployeesPage";
import AttendancePage from "./pages/company-admin/AttendancePage";
import PayrollPage from "./pages/company-admin/PayrollPage";
import TasksPage from "./pages/company-admin/TasksPage";
import LeadsPage from "./pages/company-admin/LeadsPage";
import QuotationsPage from "./pages/company-admin/QuotationsPage";
import InvoicesPage from "./pages/company-admin/InvoicesPage";
import EmployeeDashboardPage from "./pages/employee/DashboardPage";
import MyTasksPage from "./pages/employee/MyTasksPage";
import { ROLES } from "./utils/constants";

function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />

      <Route
        path="/super-admin/dashboard"
        element={
          <ProtectedRoute allowedRoles={[ROLES.SUPER_ADMIN]}>
            <SuperAdminDashboardPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/super-admin/companies"
        element={
          <ProtectedRoute allowedRoles={[ROLES.SUPER_ADMIN]}>
            <CompaniesPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/super-admin/companies/new"
        element={
          <ProtectedRoute allowedRoles={[ROLES.SUPER_ADMIN]}>
            <CompanyCreatePage />
          </ProtectedRoute>
        }
      />

      <Route
        path="/admin/dashboard"
        element={
          <ProtectedRoute allowedRoles={[ROLES.COMPANY_ADMIN]}>
            <CompanyAdminDashboardPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/employees"
        element={
          <ProtectedRoute allowedRoles={[ROLES.COMPANY_ADMIN]}>
            <EmployeesPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/attendance"
        element={
          <ProtectedRoute allowedRoles={[ROLES.COMPANY_ADMIN]}>
            <AttendancePage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/payroll"
        element={
          <ProtectedRoute allowedRoles={[ROLES.COMPANY_ADMIN]}>
            <PayrollPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/tasks"
        element={
          <ProtectedRoute allowedRoles={[ROLES.COMPANY_ADMIN]}>
            <TasksPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/leads"
        element={
          <ProtectedRoute allowedRoles={[ROLES.COMPANY_ADMIN]}>
            <LeadsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/quotations"
        element={
          <ProtectedRoute allowedRoles={[ROLES.COMPANY_ADMIN]}>
            <QuotationsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/invoices"
        element={
          <ProtectedRoute allowedRoles={[ROLES.COMPANY_ADMIN]}>
            <InvoicesPage />
          </ProtectedRoute>
        }
      />

      <Route
        path="/employee/dashboard"
        element={
          <ProtectedRoute allowedRoles={[ROLES.EMPLOYEE]}>
            <EmployeeDashboardPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/employee/tasks"
        element={
          <ProtectedRoute allowedRoles={[ROLES.EMPLOYEE]}>
            <MyTasksPage />
          </ProtectedRoute>
        }
      />

      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}

export default App;
