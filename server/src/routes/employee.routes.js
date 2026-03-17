const express = require("express");
const { createEmployee, getEmployees, updateEmployee, deleteEmployee } = require("../controllers/employee.controller");
const requireAuth = require("../middleware/auth.middleware");
const allowRoles = require("../middleware/role.middleware");
const { ROLES } = require("../utils/constants");

const router = express.Router();

router.use(requireAuth, allowRoles(ROLES.COMPANY_ADMIN));
router.post("/", createEmployee);
router.get("/", getEmployees);
router.put("/:id", updateEmployee);
router.delete("/:id", deleteEmployee);

module.exports = router;
