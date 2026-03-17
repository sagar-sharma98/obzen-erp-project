const Employee = require("../models/Employee");
const User = require("../models/User");
const Attendance = require("../models/Attendance");
const Task = require("../models/Task");
const Payslip = require("../models/Payslip");
const asyncHandler = require("../middleware/asyncHandler");
const sendResponse = require("../utils/response");
const { hashPassword } = require("../services/auth.service");
const { ROLES } = require("../utils/constants");
const { buildSearchQuery, createTempPassword, getPagination } = require("../utils/helpers");
const { applyCompanyScope } = require("../middleware/companyScope.middleware");

const createEmployee = asyncHandler(async (req, res) => {
  const {
    employeeCode,
    fullName,
    email,
    phoneNumber,
    department,
    designation,
    joiningDate,
    salary,
    status,
  } = req.body;

  if (!employeeCode || !fullName || !email || !phoneNumber || !department || !designation || !joiningDate || !salary) {
    return sendResponse(res, 400, "Please fill all required employee details");
  }

  const existingEmail = await User.findOne({ email: email.toLowerCase() });
  if (existingEmail) {
    return sendResponse(res, 400, "Employee email already exists");
  }

  const tempPassword = createTempPassword(fullName);
  const passwordHash = await hashPassword(tempPassword);

  const user = await User.create({
    fullName,
    email: email.toLowerCase(),
    passwordHash,
    role: ROLES.EMPLOYEE,
    companyId: req.user.companyId,
  });

  const employee = await Employee.create({
    companyId: req.user.companyId,
    employeeCode,
    fullName,
    email: email.toLowerCase(),
    phoneNumber,
    department,
    designation,
    joiningDate,
    salary,
    status: status || "Active",
    userId: user._id,
  });

  user.employeeId = employee._id;
  await user.save();

  return sendResponse(res, 201, "Employee created successfully", {
    employee,
    credentials: {
      email: user.email,
      tempPassword,
    },
  });
});

const getEmployees = asyncHandler(async (req, res) => {
  const { page, limit, skip } = getPagination(req.query);
  const query = applyCompanyScope(buildSearchQuery(req.query.search, ["fullName", "email", "department", "designation"]), req.user);

  const [employees, total] = await Promise.all([
    Employee.find(query).sort({ createdAt: -1 }).skip(skip).limit(limit),
    Employee.countDocuments(query),
  ]);

  return sendResponse(res, 200, "Employees fetched successfully", {
    items: employees,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  });
});

const updateEmployee = asyncHandler(async (req, res) => {
  const employee = await Employee.findOne({
    _id: req.params.id,
    ...applyCompanyScope({}, req.user),
  });

  if (!employee) {
    return sendResponse(res, 404, "Employee not found");
  }

  const nextEmail = req.body.email ? req.body.email.toLowerCase() : employee.email;
  if (nextEmail !== employee.email) {
    const emailOwner = await User.findOne({ email: nextEmail, _id: { $ne: employee.userId } });
    if (emailOwner) {
      return sendResponse(res, 400, "Email is already used by another user");
    }
  }

  const updatedEmployee = await Employee.findByIdAndUpdate(
    employee._id,
    {
      employeeCode: req.body.employeeCode || employee.employeeCode,
      fullName: req.body.fullName || employee.fullName,
      email: nextEmail,
      phoneNumber: req.body.phoneNumber || employee.phoneNumber,
      department: req.body.department || employee.department,
      designation: req.body.designation || employee.designation,
      joiningDate: req.body.joiningDate || employee.joiningDate,
      salary: req.body.salary ?? employee.salary,
      status: req.body.status || employee.status,
    },
    { new: true, runValidators: true }
  );

  if (employee.userId) {
    await User.findByIdAndUpdate(employee.userId, {
      fullName: updatedEmployee.fullName,
      email: updatedEmployee.email,
      isActive: updatedEmployee.status === "Active",
    });
  }

  return sendResponse(res, 200, "Employee updated successfully", updatedEmployee);
});

const deleteEmployee = asyncHandler(async (req, res) => {
  const employee = await Employee.findOne({
    _id: req.params.id,
    ...applyCompanyScope({}, req.user),
  });

  if (!employee) {
    return sendResponse(res, 404, "Employee not found");
  }

  await Promise.all([
    User.findByIdAndDelete(employee.userId),
    Attendance.deleteMany({ employeeId: employee._id }),
    Task.deleteMany({ assignedTo: employee._id }),
    Payslip.deleteMany({ employeeId: employee._id }),
    Employee.findByIdAndDelete(employee._id),
  ]);

  return sendResponse(res, 200, "Employee deleted successfully");
});

module.exports = {
  createEmployee,
  getEmployees,
  updateEmployee,
  deleteEmployee,
};
