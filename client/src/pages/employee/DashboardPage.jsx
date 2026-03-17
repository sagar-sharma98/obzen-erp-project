import { useEffect, useState } from "react";
import { Pie, PieChart, ResponsiveContainer, Tooltip, Cell } from "recharts";
import DashboardLayout from "../../components/layout/DashboardLayout";
import StatCard from "../../components/common/StatCard";
import EmptyState from "../../components/common/EmptyState";
import { fetchDashboard } from "../../api/dashboard.api";

const colors = ["#2563eb", "#10b981", "#f59e0b"];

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

  const taskStatusData = dashboard?.taskStatusData?.map((item) => ({
    name: item._id,
    value: item.count,
  })) || [];

  return (
    <DashboardLayout title="Employee Dashboard" subtitle="View your work summary and update assigned tasks.">
      {loading ? (
        <div className="rounded-3xl bg-white p-10 text-center text-slate-500 shadow-soft">Loading dashboard...</div>
      ) : (
        <div className="space-y-6">
          <div className="grid gap-4 md:grid-cols-3">
            <StatCard title="Assigned Tasks" value={dashboard?.stats?.taskCount || 0} />
            <StatCard title="Completed Tasks" value={dashboard?.stats?.completedTasks || 0} />
            <StatCard title="Pending Tasks" value={dashboard?.stats?.pendingTasks || 0} />
          </div>

          <div className="grid gap-6 xl:grid-cols-[0.9fr_1.1fr]">
            <div className="rounded-3xl bg-white p-6 shadow-soft">
              <h3 className="text-lg font-semibold text-slate-900">Task progress</h3>
              {taskStatusData.length ? (
                <div className="mt-5 h-72">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie data={taskStatusData} dataKey="value" nameKey="name" outerRadius={110} label>
                        {taskStatusData.map((entry, index) => (
                          <Cell key={entry.name} fill={colors[index % colors.length]} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              ) : (
                <div className="mt-5">
                  <EmptyState title="No task data" message="Your assigned task progress will be visible here." />
                </div>
              )}
            </div>

            <div className="rounded-3xl bg-slate-900 p-6 text-white shadow-soft">
              <p className="text-sm uppercase tracking-[0.3em] text-slate-400">Profile</p>
              <h3 className="mt-3 text-3xl font-bold">{dashboard?.employee?.fullName || "Employee"}</h3>
              <div className="mt-6 grid gap-4 md:grid-cols-2">
                <div className="rounded-3xl bg-white/10 p-4">
                  <p className="text-sm text-slate-300">Employee Code</p>
                  <p className="mt-2 font-semibold">{dashboard?.employee?.employeeCode || "-"}</p>
                </div>
                <div className="rounded-3xl bg-white/10 p-4">
                  <p className="text-sm text-slate-300">Department</p>
                  <p className="mt-2 font-semibold">{dashboard?.employee?.department || "-"}</p>
                </div>
                <div className="rounded-3xl bg-white/10 p-4">
                  <p className="text-sm text-slate-300">Designation</p>
                  <p className="mt-2 font-semibold">{dashboard?.employee?.designation || "-"}</p>
                </div>
                <div className="rounded-3xl bg-white/10 p-4">
                  <p className="text-sm text-slate-300">Email</p>
                  <p className="mt-2 font-semibold">{dashboard?.employee?.email || "-"}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}

export default DashboardPage;
