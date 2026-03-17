const mongoose = require("mongoose");
const Attendance = require("../models/Attendance");
const Employee = require("../models/Employee");
const asyncHandler = require("../middleware/asyncHandler");
const sendResponse = require("../utils/response");
const { applyCompanyScope } = require("../middleware/companyScope.middleware");
const { getMonthRange, getPagination } = require("../utils/helpers");

const markAttendance = asyncHandler(async (req, res) => {
  const { employeeId, date, checkInTime, checkOutTime, status } = req.body;

  if (!employeeId || !date || !status) {
    return sendResponse(res, 400, "Employee, date and status are required");
  }

  const employee = await Employee.findOne({
    _id: employeeId,
    ...applyCompanyScope({}, req.user),
  });

  if (!employee) {
    return sendResponse(res, 404, "Employee not found");
  }

  const attendance = await Attendance.create({
    companyId: employee.companyId,
    employeeId,
    date,
    checkInTime: checkInTime || "",
    checkOutTime: checkOutTime || "",
    status,
    markedBy: req.user._id,
  });

  return sendResponse(res, 201, "Attendance marked successfully", attendance);
});

const getAttendance = asyncHandler(async (req, res) => {
  const { page, limit, skip } = getPagination(req.query);
  const query = applyCompanyScope({}, req.user);

  if (req.query.employeeId) {
    query.employeeId = new mongoose.Types.ObjectId(req.query.employeeId);
  }

  if (req.query.date) {
    const currentDate = new Date(req.query.date);
    const nextDate = new Date(req.query.date);
    nextDate.setDate(nextDate.getDate() + 1);
    query.date = { $gte: currentDate, $lt: nextDate };
  }

  const [records, total] = await Promise.all([
    Attendance.find(query)
      .populate("employeeId", "employeeCode fullName department designation")
      .sort({ date: -1, createdAt: -1 })
      .skip(skip)
      .limit(limit),
    Attendance.countDocuments(query),
  ]);

  return sendResponse(res, 200, "Attendance fetched successfully", {
    items: records,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  });
});

const getAttendanceReport = asyncHandler(async (req, res) => {
  const month = Number(req.query.month);
  const year = Number(req.query.year);

  if (!month || !year) {
    return sendResponse(res, 400, "Month and year are required");
  }

  const { startDate, endDate } = getMonthRange(month, year);
  const query = applyCompanyScope(
    {
      date: { $gte: startDate, $lte: endDate },
    },
    req.user
  );

  if (req.query.employeeId) {
    query.employeeId = new mongoose.Types.ObjectId(req.query.employeeId);
  }

  const report = await Attendance.aggregate([
    { $match: query },
    {
      $group: {
        _id: "$employeeId",
        presentDays: {
          $sum: {
            $cond: [{ $eq: ["$status", "Present"] }, 1, 0],
          },
        },
        absentDays: {
          $sum: {
            $cond: [{ $eq: ["$status", "Absent"] }, 1, 0],
          },
        },
        leaveDays: {
          $sum: {
            $cond: [{ $eq: ["$status", "Leave"] }, 1, 0],
          },
        },
      },
    },
    {
      $lookup: {
        from: "employees",
        localField: "_id",
        foreignField: "_id",
        as: "employee",
      },
    },
    { $unwind: "$employee" },
    {
      $project: {
        employeeId: "$_id",
        employeeCode: "$employee.employeeCode",
        fullName: "$employee.fullName",
        department: "$employee.department",
        presentDays: 1,
        absentDays: 1,
        leaveDays: 1,
      },
    },
  ]);

  return sendResponse(res, 200, "Attendance report fetched successfully", report);
});

module.exports = {
  markAttendance,
  getAttendance,
  getAttendanceReport,
};
