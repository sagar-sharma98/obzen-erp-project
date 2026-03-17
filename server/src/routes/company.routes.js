const express = require("express");
const { createCompany, listCompanies, getCompanyStats } = require("../controllers/company.controller");
const requireAuth = require("../middleware/auth.middleware");
const allowRoles = require("../middleware/role.middleware");
const { ROLES } = require("../utils/constants");

const router = express.Router();

router.use(requireAuth, allowRoles(ROLES.SUPER_ADMIN));
router.post("/", createCompany);
router.get("/", listCompanies);
router.get("/:id/stats", getCompanyStats);

module.exports = router;
