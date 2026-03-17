import { useEffect, useMemo, useState } from "react";
import DashboardLayout from "../../components/layout/DashboardLayout";
import DataTable from "../../components/common/DataTable";
import Modal from "../../components/common/Modal";
import FormInput from "../../components/common/FormInput";
import StatusBadge from "../../components/common/StatusBadge";
import { fetchEmployees } from "../../api/employee.api";
import { createTask, deleteTask, fetchTasks, updateTask, updateTaskStatus } from "../../api/task.api";
import { taskPriorityOptions, taskStatusOptions } from "../../utils/constants";
import { formatDate } from "../../utils/formatters";

const initialForm = {
  title: "",
  description: "",
  assignedTo: "",
  deadline: "",
  priority: "Medium",
  status: "Pending",
};

function TasksPage() {
  const [tasks, setTasks] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [open, setOpen] = useState(false);
  const [formData, setFormData] = useState(initialForm);
  const [editingTask, setEditingTask] = useState(null);
  const [message, setMessage] = useState("");

  const employeeOptions = useMemo(
    () => employees.map((employee) => ({ label: `${employee.employeeCode} - ${employee.fullName}`, value: employee._id })),
    [employees]
  );

  const loadData = async () => {
    const [taskResponse, employeeResponse] = await Promise.all([
      fetchTasks({ page: 1, limit: 50 }),
      fetchEmployees({ page: 1, limit: 100 }),
    ]);
    setTasks(taskResponse.data.items || []);
    setEmployees(employeeResponse.data.items || []);
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleChange = (event) => {
    setFormData((prev) => ({
      ...prev,
      [event.target.name]: event.target.value,
    }));
  };

  const closeModal = () => {
    setOpen(false);
    setEditingTask(null);
    setFormData(initialForm);
  };

  const handleEdit = (task) => {
    setEditingTask(task);
    setFormData({
      title: task.title,
      description: task.description,
      assignedTo: task.assignedTo?._id || "",
      deadline: task.deadline?.split("T")[0] || "",
      priority: task.priority,
      status: task.status,
    });
    setOpen(true);
  };

  const handleDelete = async (taskId) => {
    if (!window.confirm("Delete this task?")) return;
    await deleteTask(taskId);
    setMessage("Task deleted successfully");
    loadData();
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (editingTask) {
      await updateTask(editingTask._id, formData);
      setMessage("Task updated successfully");
    } else {
      await createTask(formData);
      setMessage("Task created successfully");
    }
    closeModal();
    loadData();
  };

  const handleQuickStatusChange = async (taskId, status) => {
    await updateTaskStatus(taskId, { status });
    loadData();
  };

  const columns = [
    { key: "title", label: "Task Title" },
    {
      key: "assignedTo",
      label: "Assigned To",
      render: (row) => row.assignedTo?.fullName || "-",
    },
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
    <DashboardLayout title="Tasks" subtitle="Assign work to employees and track progress.">
      <div className="space-y-6">
        <div className="flex items-center justify-between rounded-3xl bg-white p-5 shadow-soft">
          <div>
            <h3 className="text-lg font-semibold text-slate-900">Task list</h3>
            <p className="text-sm text-slate-500">Manage assignment, deadline, and task status.</p>
          </div>
          <button type="button" onClick={() => setOpen(true)} className="rounded-2xl bg-brand-500 px-5 py-3 text-sm font-semibold text-white">
            Create Task
          </button>
        </div>

        {message ? <div className="rounded-2xl bg-emerald-50 px-4 py-3 text-sm text-emerald-700">{message}</div> : null}

        <DataTable
          columns={columns}
          rows={tasks}
          actions={(row) => (
            <div className="space-y-2">
              <div className="flex gap-2">
                <button type="button" onClick={() => handleEdit(row)} className="rounded-xl bg-slate-100 px-3 py-2 text-xs font-semibold text-slate-700">
                  Edit
                </button>
                <button type="button" onClick={() => handleDelete(row._id)} className="rounded-xl bg-rose-100 px-3 py-2 text-xs font-semibold text-rose-700">
                  Delete
                </button>
              </div>
              <select
                value={row.status}
                onChange={(event) => handleQuickStatusChange(row._id, event.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs outline-none"
              >
                {taskStatusOptions.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
            </div>
          )}
        />

        <Modal title={editingTask ? "Edit Task" : "Create Task"} open={open} onClose={closeModal}>
          <form onSubmit={handleSubmit} className="grid gap-4 md:grid-cols-2">
            <FormInput label="Task Title" name="title" value={formData.title} onChange={handleChange} required />
            <label className="block">
              <span className="mb-2 block text-sm font-medium text-slate-700">Assign Employee</span>
              <select
                name="assignedTo"
                value={formData.assignedTo}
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
            <div className="md:col-span-2">
              <FormInput label="Description" name="description" value={formData.description} onChange={handleChange} required textarea />
            </div>
            <FormInput label="Deadline" name="deadline" type="date" value={formData.deadline} onChange={handleChange} required />
            <FormInput label="Priority" name="priority" value={formData.priority} onChange={handleChange} options={taskPriorityOptions} required />
            <FormInput label="Status" name="status" value={formData.status} onChange={handleChange} options={taskStatusOptions} required />
            <div className="flex items-end">
              <button type="submit" className="w-full rounded-2xl bg-brand-500 px-4 py-3 font-semibold text-white">
                {editingTask ? "Update Task" : "Create Task"}
              </button>
            </div>
          </form>
        </Modal>
      </div>
    </DashboardLayout>
  );
}

export default TasksPage;
