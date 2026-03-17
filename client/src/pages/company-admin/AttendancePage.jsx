import { useEffect, useMemo, useState } from "react";
import DashboardLayout from "../../components/layout/DashboardLayout";
import DataTable from "../../components/common/DataTable";
import FormInput from "../../components/common/FormInput";
import StatusBadge from "../../components/common/StatusBadge";
import { fetchEmployees } from "../../api/employee.api";
import { fetchAttendance, fetchAttendanceReport, markAttendance } from "../../api/attendance.api";
import { attendanceStatusOptions } from "../../utils/constants";
import { formatDate } from "../../utils/formatters";

const initialForm = {
  employeeId: "",
  date: "",
  checkInTime: "",
  checkOutTime: "",
  status: "Present",
};

function AttendancePage() {
  const [employees, setEmployees] = useState([]);
  const [attendanceList, setAttendanceList] = useState([]);
  const [reportList, setReportList] = useState([]);
  const [formData, setFormData] = useState(initialForm);
  const [reportFilters, setReportFilters] = useState({
    month: new Date().getMonth() + 1,
    year: new Date().getFullYear(),
    employeeId: "",
  });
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

  const loadAttendance = async () => {
    const response = await fetchAttendance({ page: 1, limit: 50 });
    setAttendanceList(response.data.items || []);
  };

  const loadReport = async (filters = reportFilters) => {
    const response = await fetchAttendanceReport(filters);
    setReportList(response.data || []);
  };

  useEffect(() => {
    loadEmployees();
    loadAttendance();
    loadReport();
  }, []);

  const handleFormChange = (event) => {
    setFormData((prev) => ({
      ...prev,
      [event.target.name]: event.target.value,
    }));
  };

  const handleReportChange = (event) => {
    setReportFilters((prev) => ({
      ...prev,
      [event.target.name]: event.target.value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setMessage("");
    setError("");

    try {
      await markAttendance(formData);
      setMessage("Attendance marked successfully");
      setFormData(initialForm);
      loadAttendance();
      loadReport();
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Attendance could not be marked");
    }
  };

  const attendanceColumns = [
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
      key: "date",
      label: "Date",
      render: (row) => formatDate(row.date),
    },
    { key: "checkInTime", label: "Check In" },
    { key: "checkOutTime", label: "Check Out" },
    {
      key: "status",
      label: "Status",
      render: (row) => <StatusBadge value={row.status} />,
    },
  ];

  const reportColumns = [
    { key: "employeeCode", label: "Employee ID" },
    { key: "fullName", label: "Full Name" },
    { key: "department", label: "Department" },
    { key: "presentDays", label: "Present Days" },
    { key: "absentDays", label: "Absent Days" },
    { key: "leaveDays", label: "Leave Days" },
  ];

  return (
    <DashboardLayout title="Attendance" subtitle="Mark employee attendance and review monthly reports.">
      <div className="space-y-6">
        <form onSubmit={handleSubmit} className="rounded-3xl bg-white p-6 shadow-soft">
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-5">
            <label className="block">
              <span className="mb-2 block text-sm font-medium text-slate-700">Employee</span>
              <select
                name="employeeId"
                value={formData.employeeId}
                onChange={handleFormChange}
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
            <FormInput label="Date" name="date" type="date" value={formData.date} onChange={handleFormChange} required />
            <FormInput label="Check In" name="checkInTime" type="time" value={formData.checkInTime} onChange={handleFormChange} />
            <FormInput label="Check Out" name="checkOutTime" type="time" value={formData.checkOutTime} onChange={handleFormChange} />
            <FormInput label="Status" name="status" value={formData.status} onChange={handleFormChange} options={attendanceStatusOptions} required />
          </div>

          {message ? <div className="mt-4 rounded-2xl bg-emerald-50 px-4 py-3 text-sm text-emerald-700">{message}</div> : null}
          {error ? <div className="mt-4 rounded-2xl bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</div> : null}

          <button type="submit" className="mt-5 rounded-2xl bg-brand-500 px-6 py-3 font-semibold text-white">
            Mark Attendance
          </button>
        </form>

        <DataTable columns={attendanceColumns} rows={attendanceList} />

        <div className="rounded-3xl bg-white p-6 shadow-soft">
          <div className="mb-5 flex flex-col gap-4 md:flex-row md:items-end">
            <FormInput label="Month" name="month" type="number" value={reportFilters.month} onChange={handleReportChange} required />
            <FormInput label="Year" name="year" type="number" value={reportFilters.year} onChange={handleReportChange} required />
            <label className="block flex-1">
              <span className="mb-2 block text-sm font-medium text-slate-700">Employee</span>
              <select
                name="employeeId"
                value={reportFilters.employeeId}
                onChange={handleReportChange}
                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 outline-none focus:border-brand-500"
              >
                <option value="">All employees</option>
                {employeeOptions.map((employee) => (
                  <option key={employee.value} value={employee.value}>
                    {employee.label}
                  </option>
                ))}
              </select>
            </label>
            <button type="button" onClick={() => loadReport()} className="rounded-2xl bg-slate-900 px-6 py-3 text-sm font-semibold text-white">
              Generate Report
            </button>
          </div>

          <DataTable columns={reportColumns} rows={reportList} />
        </div>
      </div>
    </DashboardLayout>
  );
}

export default AttendancePage;
