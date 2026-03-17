const express = require("express");
const { markAttendance, getAttendance, getAttendanceReport } = require("../controllers/attendance.controller");
const requireAuth = require("../middleware/auth.middleware");
const allowRoles = require("../middleware/role.middleware");
const { ROLES } = require("../utils/constants");

const router = express.Router();

router.use(requireAuth, allowRoles(ROLES.COMPANY_ADMIN));
router.post("/", markAttendance);
router.get("/", getAttendance);
router.get("/report", getAttendanceReport);

module.exports = router;
