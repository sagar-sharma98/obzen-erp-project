import { useEffect, useState } from "react";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import DashboardLayout from "../../components/layout/DashboardLayout";
import StatCard from "../../components/common/StatCard";
import EmptyState from "../../components/common/EmptyState";
import { fetchDashboard } from "../../api/dashboard.api";

function DashboardPage() {
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        const response = await fetchDashboard();
        setDashboard(response.data);
      } finally {
        setLoading(false);
      }
    };

    loadDashboard();
  }, []);

  return (
    <DashboardLayout title="Super Admin Dashboard" subtitle="Manage companies and platform growth from one place.">
      {loading ? (
        <div className="rounded-3xl bg-white p-10 text-center text-slate-500 shadow-soft">Loading dashboard...</div>
      ) : (
        <div className="space-y-6">
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            <StatCard title="Total Companies" value={dashboard?.stats?.totalCompanies || 0} />
            <StatCard title="Total Employees" value={dashboard?.stats?.totalEmployees || 0} />
            <StatCard title="Total Leads" value={dashboard?.stats?.totalLeads || 0} />
            <StatCard title="Paid Invoices" value={dashboard?.stats?.paidInvoices || 0} />
          </div>

          <div className="grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
            <div className="rounded-3xl bg-white p-6 shadow-soft">
              <div className="mb-5">
                <h3 className="text-lg font-semibold text-slate-900">Company overview</h3>
                <p className="text-sm text-slate-500">Employee distribution across companies</p>
              </div>
              {dashboard?.companyList?.length ? (
                <div className="h-80">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={dashboard.companyList}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="name" />
                      <YAxis />
                      <Tooltip />
                      <Bar dataKey="employeeCount" fill="#2563eb" radius={[8, 8, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              ) : (
                <EmptyState title="No companies yet" message="Create the first company to start platform onboarding." />
              )}
            </div>

            <div className="rounded-3xl bg-white p-6 shadow-soft">
              <h3 className="text-lg font-semibold text-slate-900">Latest companies</h3>
              <div className="mt-5 space-y-4">
                {dashboard?.companyList?.slice(0, 5).map((company) => (
                  <div key={company._id} className="rounded-2xl bg-slate-50 p-4">
                    <p className="font-semibold text-slate-900">{company.name}</p>
                    <p className="text-sm text-slate-500">{company.email}</p>
                    <p className="mt-2 text-sm text-slate-600">{company.employeeCount} employees</p>
                  </div>
                ))}
                {!dashboard?.companyList?.length ? (
                  <EmptyState title="Nothing to show" message="Company cards will appear here." />
                ) : null}
              </div>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}

export default DashboardPage;
