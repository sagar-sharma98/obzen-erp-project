const Company = require("../models/Company");
const Employee = require("../models/Employee");
const Attendance = require("../models/Attendance");
const Task = require("../models/Task");
const Lead = require("../models/Lead");
const Invoice = require("../models/Invoice");
const Payslip = require("../models/Payslip");
const { ROLES } = require("../utils/constants");

const getSuperAdminDashboard = async () => {
  const [totalCompanies, totalEmployees, totalLeads, paidInvoices] = await Promise.all([
    Company.countDocuments(),
    Employee.countDocuments(),
    Lead.countDocuments(),
    Invoice.countDocuments({ paymentStatus: "Paid" }),
  ]);

  const companyList = await Company.aggregate([
    {
      $lookup: {
        from: "employees",
        localField: "_id",
        foreignField: "companyId",
        as: "employees",
      },
    },
    {
      $project: {
        name: 1,
        email: 1,
        employeeCount: { $size: "$employees" },
        createdAt: 1,
      },
    },
    { $sort: { createdAt: -1 } },
  ]);

  return {
    stats: { totalCompanies, totalEmployees, totalLeads, paidInvoices },
    companyList,
  };
};

const getCompanyAdminDashboard = async (companyId) => {
  const todayStart = new Date();
  todayStart.setHours(0, 0, 0, 0);
  const todayEnd = new Date();
  todayEnd.setHours(23, 59, 59, 999);

  const [employeeCount, todayAttendance, pendingTasks, activeLeads, unpaidInvoices, payslipCount] =
    await Promise.all([
      Employee.countDocuments({ companyId }),
      Attendance.countDocuments({ companyId, date: { $gte: todayStart, $lte: todayEnd } }),
      Task.countDocuments({ companyId, status: { $ne: "Completed" } }),
      Lead.countDocuments({ companyId, leadStatus: { $nin: ["Closed", "Lost"] } }),
      Invoice.countDocuments({ companyId, paymentStatus: { $ne: "Paid" } }),
      Payslip.countDocuments({ companyId }),
    ]);

  const attendanceByStatus = await Attendance.aggregate([
    { $match: { companyId } },
    { $group: { _id: "$status", count: { $sum: 1 } } },
  ]);

  const taskByStatus = await Task.aggregate([
    { $match: { companyId } },
    { $group: { _id: "$status", count: { $sum: 1 } } },
  ]);

  return {
    stats: {
      employeeCount,
      todayAttendance,
      pendingTasks,
      activeLeads,
      unpaidInvoices,
      payslipCount,
    },
    attendanceByStatus,
    taskByStatus,
  };
};

const getEmployeeDashboard = async (user) => {
  const employee = await Employee.findOne({ userId: user._id });

  if (!employee) {
    return {
      stats: {
        taskCount: 0,
        completedTasks: 0,
        pendingTasks: 0,
      },
      taskStatusData: [],
    };
  }

  const [taskCount, completedTasks, pendingTasks] = await Promise.all([
    Task.countDocuments({ assignedTo: employee._id }),
    Task.countDocuments({ assignedTo: employee._id, status: "Completed" }),
    Task.countDocuments({ assignedTo: employee._id, status: { $ne: "Completed" } }),
  ]);

  const taskStatusData = await Task.aggregate([
    { $match: { assignedTo: employee._id } },
    { $group: { _id: "$status", count: { $sum: 1 } } },
  ]);

  return {
    stats: { taskCount, completedTasks, pendingTasks },
    taskStatusData,
    employee,
  };
};

const getDashboardByRole = async (user) => {
  if (user.role === ROLES.SUPER_ADMIN) {
    return getSuperAdminDashboard();
  }

  if (user.role === ROLES.COMPANY_ADMIN) {
    return getCompanyAdminDashboard(user.companyId);
  }

  return getEmployeeDashboard(user);
};

module.exports = {
  getDashboardByRole,
};
