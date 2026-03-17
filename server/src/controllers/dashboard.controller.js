const asyncHandler = require("../middleware/asyncHandler");
const sendResponse = require("../utils/response");
const { getDashboardByRole } = require("../services/dashboard.service");

const getDashboard = asyncHandler(async (req, res) => {
  const dashboard = await getDashboardByRole(req.user);
  return sendResponse(res, 200, "Dashboard fetched successfully", dashboard);
});

module.exports = {
  getDashboard,
};
