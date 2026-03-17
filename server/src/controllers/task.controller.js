const Task = require("../models/Task");
const Employee = require("../models/Employee");
const asyncHandler = require("../middleware/asyncHandler");
const sendResponse = require("../utils/response");
const { applyCompanyScope } = require("../middleware/companyScope.middleware");
const { getPagination } = require("../utils/helpers");
const { ROLES } = require("../utils/constants");

const createTask = asyncHandler(async (req, res) => {
  const { title, description, assignedTo, deadline, priority, status } = req.body;

  if (!title || !description || !assignedTo || !deadline) {
    return sendResponse(res, 400, "Title, description, assigned employee and deadline are required");
  }

  const employee = await Employee.findOne({
    _id: assignedTo,
    ...applyCompanyScope({}, req.user),
  });

  if (!employee) {
    return sendResponse(res, 404, "Employee not found");
  }

  const task = await Task.create({
    companyId: req.user.companyId,
    title,
    description,
    assignedTo,
    assignedBy: req.user._id,
    deadline,
    priority: priority || "Medium",
    status: status || "Pending",
  });

  return sendResponse(res, 201, "Task created successfully", task);
});

const getTasks = asyncHandler(async (req, res) => {
  const { page, limit, skip } = getPagination(req.query);
  const query = applyCompanyScope({}, req.user);

  if (req.query.status) {
    query.status = req.query.status;
  }

  const [items, total] = await Promise.all([
    Task.find(query)
      .populate("assignedTo", "fullName employeeCode")
      .populate("assignedBy", "fullName")
      .sort({ deadline: 1, createdAt: -1 })
      .skip(skip)
      .limit(limit),
    Task.countDocuments(query),
  ]);

  return sendResponse(res, 200, "Tasks fetched successfully", {
    items,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  });
});

const getMyTasks = asyncHandler(async (req, res) => {
  const employee = await Employee.findOne({ userId: req.user._id });

  if (!employee) {
    return sendResponse(res, 200, "Tasks fetched successfully", []);
  }

  const tasks = await Task.find({ assignedTo: employee._id })
    .populate("assignedBy", "fullName")
    .sort({ deadline: 1, createdAt: -1 });

  return sendResponse(res, 200, "Tasks fetched successfully", tasks);
});

const updateTask = asyncHandler(async (req, res) => {
  const task = await Task.findOne({
    _id: req.params.id,
    ...applyCompanyScope({}, req.user),
  });

  if (!task) {
    return sendResponse(res, 404, "Task not found");
  }

  if (req.body.assignedTo) {
    const employee = await Employee.findOne({
      _id: req.body.assignedTo,
      ...applyCompanyScope({}, req.user),
    });

    if (!employee) {
      return sendResponse(res, 404, "Assigned employee not found");
    }
  }

  Object.assign(task, req.body);
  await task.save();

  return sendResponse(res, 200, "Task updated successfully", task);
});

const deleteTask = asyncHandler(async (req, res) => {
  const task = await Task.findOneAndDelete({
    _id: req.params.id,
    ...applyCompanyScope({}, req.user),
  });

  if (!task) {
    return sendResponse(res, 404, "Task not found");
  }

  return sendResponse(res, 200, "Task deleted successfully");
});

const updateTaskStatus = asyncHandler(async (req, res) => {
  const task = await Task.findById(req.params.id).populate("assignedTo");

  if (!task) {
    return sendResponse(res, 404, "Task not found");
  }

  if (req.user.role === ROLES.EMPLOYEE) {
    const employee = await Employee.findOne({ userId: req.user._id });
    if (!employee || String(task.assignedTo._id) !== String(employee._id)) {
      return sendResponse(res, 403, "You can only update your own task");
    }
  } else if (String(task.companyId) !== String(req.user.companyId)) {
    return sendResponse(res, 403, "You can only update your company tasks");
  }

  task.status = req.body.status || task.status;
  await task.save();

  return sendResponse(res, 200, "Task status updated successfully", task);
});

module.exports = {
  createTask,
  getTasks,
  getMyTasks,
  updateTask,
  deleteTask,
  updateTaskStatus,
};
