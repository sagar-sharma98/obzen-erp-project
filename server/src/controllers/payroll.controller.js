const Payslip = require("../models/Payslip");
const Employee = require("../models/Employee");
const asyncHandler = require("../middleware/asyncHandler");
const sendResponse = require("../utils/response");
const { calculatePayroll } = require("../services/payroll.service");
const { createPdfBuffer } = require("../services/pdf.service");
const { applyCompanyScope } = require("../middleware/companyScope.middleware");
const { getPagination } = require("../utils/helpers");
const { ROLES } = require("../utils/constants");

const generatePayslip = asyncHandler(async (req, res) => {
  const { employeeId, month, year, allowances = 0, deductions = 0 } = req.body;

  if (!employeeId || !month || !year) {
    return sendResponse(res, 400, "Employee, month and year are required");
  }

  const employee = await Employee.findOne({
    _id: employeeId,
    ...applyCompanyScope({}, req.user),
  });

  if (!employee) {
    return sendResponse(res, 404, "Employee not found");
  }

  const payrollData = await calculatePayroll({
    employee,
    month: Number(month),
    year: Number(year),
    allowances: Number(allowances),
    deductions: Number(deductions),
  });

  const payslip = await Payslip.findOneAndUpdate(
    {
      employeeId: employee._id,
      month: Number(month),
      year: Number(year),
    },
    {
      companyId: employee.companyId,
      employeeId: employee._id,
      month: Number(month),
      year: Number(year),
      basicSalary: payrollData.basicSalary,
      allowances: payrollData.allowances,
      deductions: payrollData.deductions,
      workingDays: payrollData.workingDays,
      leaveDays: payrollData.leaveDays,
      netSalary: payrollData.netSalary,
      generatedBy: req.user._id,
    },
    { upsert: true, new: true, runValidators: true }
  ).populate("employeeId", "fullName employeeCode department designation email");

  return sendResponse(res, 200, "Payslip generated successfully", {
    payslip,
    payrollData,
  });
});

const getPayslips = asyncHandler(async (req, res) => {
  const { page, limit, skip } = getPagination(req.query);
  const query = applyCompanyScope({}, req.user);

  if (req.query.employeeId) {
    query.employeeId = req.query.employeeId;
  }

  if (req.user.role === ROLES.EMPLOYEE && req.user.employeeId) {
    query.employeeId = req.user.employeeId;
  }

  const [items, total] = await Promise.all([
    Payslip.find(query)
      .populate("employeeId", "fullName employeeCode department designation email")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    Payslip.countDocuments(query),
  ]);

  return sendResponse(res, 200, "Payslips fetched successfully", {
    items,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  });
});

const getPayslipById = asyncHandler(async (req, res) => {
  const payslip = await Payslip.findOne({
    _id: req.params.id,
    ...applyCompanyScope({}, req.user),
  }).populate("employeeId", "fullName employeeCode department designation email");

  if (!payslip) {
    return sendResponse(res, 404, "Payslip not found");
  }

  if (req.user.role === ROLES.EMPLOYEE && String(payslip.employeeId._id) !== String(req.user.employeeId)) {
    return sendResponse(res, 403, "You can only access your own payslip");
  }

  return sendResponse(res, 200, "Payslip fetched successfully", payslip);
});

const downloadPayslipPdf = asyncHandler(async (req, res) => {
  const payslip = await Payslip.findOne({
    _id: req.params.id,
    ...applyCompanyScope({}, req.user),
  }).populate("employeeId", "fullName employeeCode department designation email");

  if (!payslip) {
    return sendResponse(res, 404, "Payslip not found");
  }

  if (req.user.role === ROLES.EMPLOYEE && String(payslip.employeeId._id) !== String(req.user.employeeId)) {
    return sendResponse(res, 403, "You can only access your own payslip");
  }

  const buffer = await createPdfBuffer(
    "Payslip",
    [
      `Employee Name: ${payslip.employeeId.fullName}`,
      `Employee ID: ${payslip.employeeId.employeeCode}`,
      `Department: ${payslip.employeeId.department}`,
      `Month: ${payslip.month}/${payslip.year}`,
    ],
    [],
    [
      `Basic Salary: ${payslip.basicSalary}`,
      `Allowances: ${payslip.allowances}`,
      `Deductions: ${payslip.deductions}`,
      `Working Days: ${payslip.workingDays}`,
      `Leave Days: ${payslip.leaveDays}`,
      `Net Salary: ${payslip.netSalary}`,
    ]
  );

  res.setHeader("Content-Type", "application/pdf");
  res.setHeader("Content-Disposition", `attachment; filename=payslip-${payslip.employeeId.employeeCode}.pdf`);
  res.send(buffer);
});

module.exports = {
  generatePayslip,
  getPayslips,
  getPayslipById,
  downloadPayslipPdf,
};
