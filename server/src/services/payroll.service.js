const Attendance = require("../models/Attendance");
const { getMonthRange } = require("../utils/helpers");

const calculatePayroll = async ({ employee, month, year, allowances = 0, deductions = 0 }) => {
  const { startDate, endDate } = getMonthRange(month, year);
  const attendanceRecords = await Attendance.find({
    employeeId: employee._id,
    date: { $gte: startDate, $lte: endDate },
  });

  const presentDays = attendanceRecords.filter((record) => record.status === "Present").length;
  const leaveDays = attendanceRecords.filter((record) => record.status === "Leave").length;
  const absentDays = attendanceRecords.filter((record) => record.status === "Absent").length;
  const totalDaysInMonth = new Date(year, month, 0).getDate();
  const workingDays = presentDays + leaveDays;

  const dailySalary = employee.salary / totalDaysInMonth;
  const absenceDeduction = dailySalary * absentDays;
  const finalDeductions = Number(deductions) + Number(absenceDeduction.toFixed(2));
  const netSalary = Number((employee.salary + Number(allowances) - finalDeductions).toFixed(2));

  return {
    basicSalary: employee.salary,
    allowances: Number(allowances),
    deductions: Number(finalDeductions.toFixed(2)),
    workingDays,
    leaveDays,
    presentDays,
    absentDays,
    netSalary: netSalary < 0 ? 0 : netSalary,
  };
};

module.exports = {
  calculatePayroll,
};
