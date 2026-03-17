const Company = require("../models/Company");
const User = require("../models/User");
const Employee = require("../models/Employee");
const Attendance = require("../models/Attendance");
const Task = require("../models/Task");
const Lead = require("../models/Lead");
const Invoice = require("../models/Invoice");
const asyncHandler = require("../middleware/asyncHandler");
const sendResponse = require("../utils/response");
const { hashPassword } = require("../services/auth.service");
const { ROLES } = require("../utils/constants");
const { buildSearchQuery, createTempPassword, getPagination } = require("../utils/helpers");

const createCompany = asyncHandler(async (req, res) => {
  const { companyName, companyEmail, address, contactNumber, gstNumber, adminFullName, adminEmail } = req.body;

  if (!companyName || !companyEmail || !address || !contactNumber || !adminFullName || !adminEmail) {
    return sendResponse(res, 400, "Please fill all required company and admin details");
  }

  const existingCompany = await Company.findOne({ email: companyEmail.toLowerCase() });
  if (existingCompany) {
    return sendResponse(res, 400, "Company email already exists");
  }

  const existingAdmin = await User.findOne({ email: adminEmail.toLowerCase() });
  if (existingAdmin) {
    return sendResponse(res, 400, "Company admin email already exists");
  }

  const company = await Company.create({
    name: companyName,
    email: companyEmail.toLowerCase(),
    address,
    contactNumber,
    gstNumber: gstNumber || "",
    createdBy: req.user._id,
  });

  const tempPassword = createTempPassword(adminFullName);
  const passwordHash = await hashPassword(tempPassword);

  const adminUser = await User.create({
    fullName: adminFullName,
    email: adminEmail.toLowerCase(),
    passwordHash,
    role: ROLES.COMPANY_ADMIN,
    companyId: company._id,
  });

  company.adminUserId = adminUser._id;
  await company.save();

  return sendResponse(res, 201, "Company created successfully", {
    company,
    companyAdmin: {
      id: adminUser._id,
      fullName: adminUser.fullName,
      email: adminUser.email,
      tempPassword,
    },
  });
});

const listCompanies = asyncHandler(async (req, res) => {
  const { page, limit, skip } = getPagination(req.query);
  const searchQuery = buildSearchQuery(req.query.search, ["name", "email", "address"]);

  const [companies, total] = await Promise.all([
    Company.find(searchQuery)
      .populate("adminUserId", "fullName email")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    Company.countDocuments(searchQuery),
  ]);

  return sendResponse(res, 200, "Companies fetched successfully", {
    items: companies,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  });
});

const getCompanyStats = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const [employeeCount, attendanceCount, taskCount, leadCount, invoiceCount] = await Promise.all([
    Employee.countDocuments({ companyId: id }),
    Attendance.countDocuments({ companyId: id }),
    Task.countDocuments({ companyId: id }),
    Lead.countDocuments({ companyId: id }),
    Invoice.countDocuments({ companyId: id }),
  ]);

  return sendResponse(res, 200, "Company stats fetched successfully", {
    employeeCount,
    attendanceCount,
    taskCount,
    leadCount,
    invoiceCount,
  });
});

module.exports = {
  createCompany,
  listCompanies,
  getCompanyStats,
};
