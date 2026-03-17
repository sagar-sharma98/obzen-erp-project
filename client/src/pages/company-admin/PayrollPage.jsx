import { useEffect, useMemo, useState } from "react";
import DashboardLayout from "../../components/layout/DashboardLayout";
import DataTable from "../../components/common/DataTable";
import FormInput from "../../components/common/FormInput";
import { fetchEmployees } from "../../api/employee.api";
import { downloadPayslipPdf, fetchPayslips, generatePayslip } from "../../api/payroll.api";
import { downloadBlobFile } from "../../utils/files";
import { formatCurrency } from "../../utils/formatters";

const initialForm = {
  employeeId: "",
  month: new Date().getMonth() + 1,
  year: new Date().getFullYear(),
  allowances: 0,
  deductions: 0,
};

function PayrollPage() {
  const [employees, setEmployees] = useState([]);
  const [payslips, setPayslips] = useState([]);
  const [formData, setFormData] = useState(initialForm);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const employeeOptions = useMemo(
    () => employees.map((employee) => ({ label: `${employee.employeeCode} - ${employee.fullName}`, value: employee._id })),
    [employees]
  );

  const loadEmployees = async () => {
    const response = await fetchEmployees({ page: 1, limit: 100 });
    setEmployees(response.data.items || []);
  };

  const loadPayslips = async () => {
    const response = await fetchPayslips({ page: 1, limit: 50 });
    setPayslips(response.data.items || []);
  };

  useEffect(() => {
    loadEmployees();
    loadPayslips();
  }, []);

  const handleChange = (event) => {
    setFormData((prev) => ({
      ...prev,
      [event.target.name]: event.target.value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setMessage("");
    setError("");

    try {
      const response = await generatePayslip(formData);
      setMessage(`${response.message}. Net salary: ${formatCurrency(response.data.payslip.netSalary)}`);
      setFormData(initialForm);
      loadPayslips();
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Payslip generation failed");
    }
  };

  const handleDownload = async (id, code) => {
    const blob = await downloadPayslipPdf(id);
    downloadBlobFile(blob, `payslip-${code}.pdf`);
  };

  const columns = [
    {
      key: "employeeId",
      label: "Employee",
      render: (row) => row.employeeId?.fullName || "-",
    },
    {
      key: "employeeCode",
      label: "Employee ID",
      render: (row) => row.employeeId?.employeeCode || "-",
    },
    {
      key: "month",
      label: "Month",
      render: (row) => `${row.month}/${row.year}`,
    },
    {
      key: "basicSalary",
      label: "Basic Salary",
      render: (row) => formatCurrency(row.basicSalary),
    },
    {
      key: "allowances",
      label: "Allowances",
      render: (row) => formatCurrency(row.allowances),
    },
    {
      key: "deductions",
      label: "Deductions",
      render: (row) => formatCurrency(row.deductions),
    },
    {
      key: "netSalary",
      label: "Net Salary",
      render: (row) => formatCurrency(row.netSalary),
    },
  ];

  return (
    <DashboardLayout title="Payroll" subtitle="Generate payslips based on salary and attendance data.">
      <div className="space-y-6">
        <form onSubmit={handleSubmit} className="rounded-3xl bg-white p-6 shadow-soft">
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-5">
            <label className="block xl:col-span-2">
              <span className="mb-2 block text-sm font-medium text-slate-700">Employee</span>
              <select
                name="employeeId"
                value={formData.employeeId}
                onChange={handleChange}
                required
                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 outline-none focus:border-brand-500"
              >
                <option value="">Select employee</option>
                {employeeOptions.map((employee) => (
                  <option key={employee.value} value={employee.value}>
                    {employee.label}
                  </option>
                ))}
              </select>
            </label>
            <FormInput label="Month" name="month" type="number" value={formData.month} onChange={handleChange} required />
            <FormInput label="Year" name="year" type="number" value={formData.year} onChange={handleChange} required />
            <FormInput label="Allowances" name="allowances" type="number" value={formData.allowances} onChange={handleChange} />
            <FormInput label="Deductions" name="deductions" type="number" value={formData.deductions} onChange={handleChange} />
          </div>

          {message ? <div className="mt-4 rounded-2xl bg-emerald-50 px-4 py-3 text-sm text-emerald-700">{message}</div> : null}
          {error ? <div className="mt-4 rounded-2xl bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</div> : null}

          <button type="submit" className="mt-5 rounded-2xl bg-brand-500 px-6 py-3 font-semibold text-white">
            Generate Payslip
          </button>
        </form>

        <DataTable
          columns={columns}
          rows={payslips}
          actions={(row) => (
            <button
              type="button"
              onClick={() => handleDownload(row._id, row.employeeId?.employeeCode || "employee")}
              className="rounded-xl bg-slate-100 px-3 py-2 text-xs font-semibold text-slate-700"
            >
              Download PDF
            </button>
          )}
        />
      </div>
    </DashboardLayout>
  );
}

export default PayrollPage;
