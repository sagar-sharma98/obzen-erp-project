import { useEffect, useState } from "react";
import DashboardLayout from "../../components/layout/DashboardLayout";
import DataTable from "../../components/common/DataTable";
import StatusBadge from "../../components/common/StatusBadge";
import { fetchMyTasks, updateTaskStatus } from "../../api/task.api";
import { taskStatusOptions } from "../../utils/constants";
import { formatDate } from "../../utils/formatters";

function MyTasksPage() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  const loadTasks = async () => {
    setLoading(true);
    try {
      const response = await fetchMyTasks();
      setTasks(response.data || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTasks();
  }, []);

  const handleStatusChange = async (taskId, status) => {
    await updateTaskStatus(taskId, { status });
    setMessage("Task status updated");
    loadTasks();
  };

  const columns = [
    { key: "title", label: "Task Title" },
    { key: "description", label: "Description" },
    {
      key: "assignedBy",
      label: "Assigned By",
      render: (row) => row.assignedBy?.fullName || "-",
    },
    {
      key: "deadline",
      label: "Deadline",
      render: (row) => formatDate(row.deadline),
    },
    {
      key: "priority",
      label: "Priority",
      render: (row) => <StatusBadge value={row.priority} />,
    },
    {
      key: "status",
      label: "Status",
      render: (row) => <StatusBadge value={row.status} />,
    },
  ];

  return (
    <DashboardLayout title="My Tasks" subtitle="Update your assigned work and track deadlines.">
      <div className="space-y-6">
        {message ? <div className="rounded-2xl bg-emerald-50 px-4 py-3 text-sm text-emerald-700">{message}</div> : null}

        {loading ? (
          <div className="rounded-3xl bg-white p-10 text-center text-slate-500 shadow-soft">Loading tasks...</div>
        ) : (
          <DataTable
            columns={columns}
            rows={tasks}
            actions={(row) => (
              <select
                value={row.status}
                onChange={(event) => handleStatusChange(row._id, event.target.value)}
                className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 outline-none"
              >
                {taskStatusOptions.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
            )}
          />
        )}
      </div>
    </DashboardLayout>
  );
}

export default MyTasksPage;
