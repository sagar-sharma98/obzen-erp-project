import { useEffect, useState } from "react";
import DashboardLayout from "../../components/layout/DashboardLayout";
import DataTable from "../../components/common/DataTable";
import Modal from "../../components/common/Modal";
import FormInput from "../../components/common/FormInput";
import StatusBadge from "../../components/common/StatusBadge";
import { createEmployee, deleteEmployee, fetchEmployees, updateEmployee } from "../../api/employee.api";
import { employeeStatusOptions } from "../../utils/constants";
import { formatCurrency, toInputDate } from "../../utils/formatters";

const initialForm = {
  employeeCode: "",
  fullName: "",
  email: "",
  phoneNumber: "",
  department: "",
  designation: "",
  joiningDate: "",
  salary: "",
  status: "Active",
};

function EmployeesPage() {
  const [employees, setEmployees] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [formData, setFormData] = useState(initialForm);
  const [editingEmployee, setEditingEmployee] = useState(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const loadEmployees = async (searchValue = "") => {
    setLoading(true);
    try {
      const response = await fetchEmployees({ search: searchValue, page: 1, limit: 50 });
      setEmployees(response.data.items || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadEmployees();
  }, []);

  const resetForm = () => {
    setFormData(initialForm);
    setEditingEmployee(null);
    setOpen(false);
  };

  const handleChange = (event) => {
    setFormData((prev) => ({
      ...prev,
      [event.target.name]: event.target.value,
    }));
  };

  const handleEdit = (employee) => {
    setEditingEmployee(employee);
    setFormData({
      employeeCode: employee.employeeCode,
      fullName: employee.fullName,
      email: employee.email,
      phoneNumber: employee.phoneNumber,
      department: employee.department,
      designation: employee.designation,
      joiningDate: toInputDate(employee.joiningDate),
      salary: employee.salary,
      status: employee.status,
    });
    setOpen(true);
  };

  const handleDelete = async (employeeId) => {
    if (!window.confirm("Delete this employee?")) return;

    try {
      await deleteEmployee(employeeId);
      setMessage("Employee deleted successfully");
      loadEmployees(search);
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Delete failed");
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setMessage("");
    setError("");

    try {
      const response = editingEmployee
        ? await updateEmployee(editingEmployee._id, formData)
        : await createEmployee(formData);

      if (response.data?.credentials?.tempPassword) {
        setMessage(`Employee created. Temp password: ${response.data.credentials.tempPassword}`);
      } else {
        setMessage(response.message || "Employee saved successfully");
      }

      resetForm();
      loadEmployees(search);
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Employee save failed");
    }
  };

  const columns = [
    { key: "employeeCode", label: "Employee ID" },
    { key: "fullName", label: "Full Name" },
    { key: "email", label: "Email" },
    { key: "department", label: "Department" },
    { key: "designation", label: "Designation" },
    {
      key: "salary",
      label: "Salary",
      render: (row) => formatCurrency(row.salary),
    },
    {
      key: "status",
      label: "Status",
      render: (row) => <StatusBadge value={row.status} />,
    },
  ];

  return (
    <DashboardLayout title="Employees" subtitle="Create and manage employee records for your company.">
      <div className="space-y-6">
        <div className="rounded-3xl bg-white p-5 shadow-soft">
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <input
              type="text"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search employees"
              className="w-full rounded-2xl border border-slate-200 px-4 py-3 outline-none focus:border-brand-500 md:max-w-md"
            />
            <div className="flex gap-3">
              <button type="button" onClick={() => loadEmployees(search)} className="rounded-2xl bg-slate-900 px-5 py-3 text-sm font-semibold text-white">
                Search
              </button>
              <button type="button" onClick={() => setOpen(true)} className="rounded-2xl bg-brand-500 px-5 py-3 text-sm font-semibold text-white">
                Add Employee
              </button>
            </div>
          </div>
          {message ? <div className="mt-4 rounded-2xl bg-emerald-50 px-4 py-3 text-sm text-emerald-700">{message}</div> : null}
          {error ? <div className="mt-4 rounded-2xl bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</div> : null}
        </div>

        {loading ? (
          <div className="rounded-3xl bg-white p-10 text-center text-slate-500 shadow-soft">Loading employees...</div>
        ) : (
          <DataTable
            columns={columns}
            rows={employees}
            actions={(row) => (
              <div className="flex gap-2">
                <button type="button" onClick={() => handleEdit(row)} className="rounded-xl bg-slate-100 px-3 py-2 text-xs font-semibold text-slate-700">
                  Edit
                </button>
                <button type="button" onClick={() => handleDelete(row._id)} className="rounded-xl bg-rose-100 px-3 py-2 text-xs font-semibold text-rose-700">
                  Delete
                </button>
              </div>
            )}
          />
        )}

        <Modal title={editingEmployee ? "Edit Employee" : "Add Employee"} open={open} onClose={resetForm}>
          <form onSubmit={handleSubmit} className="grid gap-4 md:grid-cols-2">
            <FormInput label="Employee ID" name="employeeCode" value={formData.employeeCode} onChange={handleChange} required />
            <FormInput label="Full Name" name="fullName" value={formData.fullName} onChange={handleChange} required />
            <FormInput label="Email" name="email" type="email" value={formData.email} onChange={handleChange} required />
            <FormInput label="Phone Number" name="phoneNumber" value={formData.phoneNumber} onChange={handleChange} required />
            <FormInput label="Department" name="department" value={formData.department} onChange={handleChange} required />
            <FormInput label="Designation" name="designation" value={formData.designation} onChange={handleChange} required />
            <FormInput label="Joining Date" name="joiningDate" type="date" value={formData.joiningDate} onChange={handleChange} required />
            <FormInput label="Salary" name="salary" type="number" value={formData.salary} onChange={handleChange} required />
            <FormInput label="Status" name="status" value={formData.status} onChange={handleChange} options={employeeStatusOptions} required />
            <div className="flex items-end">
              <button type="submit" className="w-full rounded-2xl bg-brand-500 px-4 py-3 font-semibold text-white">
                {editingEmployee ? "Update Employee" : "Create Employee"}
              </button>
            </div>
          </form>
        </Modal>
      </div>
    </DashboardLayout>
  );
}

export default EmployeesPage;
