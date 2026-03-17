const express = require("express");
const { createTask, getTasks, getMyTasks, updateTask, deleteTask, updateTaskStatus } = require("../controllers/task.controller");
const requireAuth = require("../middleware/auth.middleware");
const allowRoles = require("../middleware/role.middleware");
const { ROLES } = require("../utils/constants");

const router = express.Router();

router.use(requireAuth);
router.post("/", allowRoles(ROLES.COMPANY_ADMIN), createTask);
router.get("/", allowRoles(ROLES.COMPANY_ADMIN), getTasks);
router.get("/my", allowRoles(ROLES.EMPLOYEE), getMyTasks);
router.put("/:id", allowRoles(ROLES.COMPANY_ADMIN), updateTask);
router.delete("/:id", allowRoles(ROLES.COMPANY_ADMIN), deleteTask);
router.patch("/:id/status", allowRoles(ROLES.COMPANY_ADMIN, ROLES.EMPLOYEE), updateTaskStatus);

module.exports = router;
