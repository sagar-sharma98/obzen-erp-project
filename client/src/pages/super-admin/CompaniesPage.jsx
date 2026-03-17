import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import DashboardLayout from "../../components/layout/DashboardLayout";
import DataTable from "../../components/common/DataTable";
import StatusBadge from "../../components/common/StatusBadge";
import { fetchCompanies, fetchCompanyStats } from "../../api/company.api";
import { formatDate } from "../../utils/formatters";

function CompaniesPage() {
  const navigate = useNavigate();
  const [companies, setCompanies] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [selectedStats, setSelectedStats] = useState(null);

  const loadCompanies = async (searchValue = "") => {
    setLoading(true);
    try {
      const response = await fetchCompanies({ search: searchValue, page: 1, limit: 20 });
      setCompanies(response.data.items || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCompanies();
  }, []);

  const handleViewStats = async (companyId) => {
    const response = await fetchCompanyStats(companyId);
    setSelectedStats(response.data);
  };

  const columns = [
    { key: "name", label: "Company Name" },
    { key: "email", label: "Company Email" },
    { key: "contactNumber", label: "Contact" },
    { key: "address", label: "Address" },
    {
      key: "adminUserId",
      label: "Company Admin",
      render: (row) => row.adminUserId?.fullName || "-",
    },
    {
      key: "createdAt",
      label: "Created On",
      render: (row) => formatDate(row.createdAt),
    },
    {
      key: "status",
      label: "Status",
      render: () => <StatusBadge value="Active" />,
    },
  ];

  return (
    <DashboardLayout title="Companies" subtitle="View all companies and check their basic stats.">
      <div className="space-y-6">
        <div className="flex flex-col gap-3 rounded-3xl bg-white p-5 shadow-soft md:flex-row md:items-center md:justify-between">
          <input
            type="text"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search by company name or email"
            className="w-full rounded-2xl border border-slate-200 px-4 py-3 outline-none focus:border-brand-500 md:max-w-md"
          />
          <div className="flex gap-3">
            <button
              type="button"
              onClick={() => loadCompanies(search)}
              className="rounded-2xl bg-slate-900 px-5 py-3 text-sm font-semibold text-white"
            >
              Search
            </button>
            <button
              type="button"
              onClick={() => navigate("/super-admin/companies/new")}
              className="rounded-2xl bg-brand-500 px-5 py-3 text-sm font-semibold text-white"
            >
              Create Company
            </button>
          </div>
        </div>

        {loading ? (
          <div className="rounded-3xl bg-white p-10 text-center text-slate-500 shadow-soft">Loading companies...</div>
        ) : (
          <DataTable
            columns={columns}
            rows={companies}
            actions={(row) => (
              <button
                type="button"
                onClick={() => handleViewStats(row._id)}
                className="rounded-xl bg-slate-100 px-3 py-2 text-xs font-semibold text-slate-700"
              >
                View Stats
              </button>
            )}
          />
        )}

        {selectedStats ? (
          <div className="grid gap-4 rounded-3xl bg-white p-6 shadow-soft sm:grid-cols-2 xl:grid-cols-5">
            <div>
              <p className="text-sm text-slate-500">Employees</p>
              <h4 className="mt-2 text-2xl font-bold text-slate-900">{selectedStats.employeeCount}</h4>
            </div>
            <div>
              <p className="text-sm text-slate-500">Attendance</p>
              <h4 className="mt-2 text-2xl font-bold text-slate-900">{selectedStats.attendanceCount}</h4>
            </div>
            <div>
              <p className="text-sm text-slate-500">Tasks</p>
              <h4 className="mt-2 text-2xl font-bold text-slate-900">{selectedStats.taskCount}</h4>
            </div>
            <div>
              <p className="text-sm text-slate-500">Leads</p>
              <h4 className="mt-2 text-2xl font-bold text-slate-900">{selectedStats.leadCount}</h4>
            </div>
            <div>
              <p className="text-sm text-slate-500">Invoices</p>
              <h4 className="mt-2 text-2xl font-bold text-slate-900">{selectedStats.invoiceCount}</h4>
            </div>
          </div>
        ) : null}
      </div>
    </DashboardLayout>
  );
}

export default CompaniesPage;
