import { useEffect, useState } from "react";
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import DashboardLayout from "../../components/layout/DashboardLayout";
import StatCard from "../../components/common/StatCard";
import EmptyState from "../../components/common/EmptyState";
import { fetchDashboard } from "../../api/dashboard.api";

const chartColors = ["#2563eb", "#10b981", "#f59e0b", "#f43f5e", "#7c3aed"];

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

  const taskChart = dashboard?.taskByStatus?.map((item) => ({
    name: item._id,
    value: item.count,
  })) || [];

  const attendanceChart = dashboard?.attendanceByStatus?.map((item) => ({
    name: item._id,
    value: item.count,
  })) || [];

  return (
    <DashboardLayout title="Company Admin Dashboard" subtitle="Track your company operations and team performance.">
      {loading ? (
        <div className="rounded-3xl bg-white p-10 text-center text-slate-500 shadow-soft">Loading dashboard...</div>
      ) : (
        <div className="space-y-6">
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            <StatCard title="Employees" value={dashboard?.stats?.employeeCount || 0} />
            <StatCard title="Today's Attendance" value={dashboard?.stats?.todayAttendance || 0} />
            <StatCard title="Pending Tasks" value={dashboard?.stats?.pendingTasks || 0} />
            <StatCard title="Active Leads" value={dashboard?.stats?.activeLeads || 0} />
            <StatCard title="Unpaid Invoices" value={dashboard?.stats?.unpaidInvoices || 0} />
            <StatCard title="Payslips Generated" value={dashboard?.stats?.payslipCount || 0} />
          </div>

          <div className="grid gap-6 xl:grid-cols-2">
            <div className="rounded-3xl bg-white p-6 shadow-soft">
              <h3 className="text-lg font-semibold text-slate-900">Task status chart</h3>
              {taskChart.length ? (
                <div className="mt-5 h-72">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie data={taskChart} dataKey="value" nameKey="name" outerRadius={110} label>
                        {taskChart.map((entry, index) => (
                          <Cell key={entry.name} fill={chartColors[index % chartColors.length]} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              ) : (
                <div className="mt-5">
                  <EmptyState title="No tasks yet" message="Assign tasks to employees to see the chart." />
                </div>
              )}
            </div>

            <div className="rounded-3xl bg-white p-6 shadow-soft">
              <h3 className="text-lg font-semibold text-slate-900">Attendance status chart</h3>
              {attendanceChart.length ? (
                <div className="mt-5 h-72">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie data={attendanceChart} dataKey="value" nameKey="name" outerRadius={110} label>
                        {attendanceChart.map((entry, index) => (
                          <Cell key={entry.name} fill={chartColors[index % chartColors.length]} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              ) : (
                <div className="mt-5">
                  <EmptyState title="No attendance records" message="Mark attendance to generate the chart." />
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}

export default DashboardPage;
