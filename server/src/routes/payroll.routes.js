const express = require("express");
const { generatePayslip, getPayslips, getPayslipById, downloadPayslipPdf } = require("../controllers/payroll.controller");
const requireAuth = require("../middleware/auth.middleware");
const allowRoles = require("../middleware/role.middleware");
const { ROLES } = require("../utils/constants");

const router = express.Router();

router.use(requireAuth);
router.post("/generate", allowRoles(ROLES.COMPANY_ADMIN), generatePayslip);
router.get("/payslips", allowRoles(ROLES.COMPANY_ADMIN, ROLES.EMPLOYEE), getPayslips);
router.get("/payslips/:id", allowRoles(ROLES.COMPANY_ADMIN, ROLES.EMPLOYEE), getPayslipById);
router.get("/payslips/:id/pdf", allowRoles(ROLES.COMPANY_ADMIN, ROLES.EMPLOYEE), downloadPayslipPdf);

module.exports = router;
