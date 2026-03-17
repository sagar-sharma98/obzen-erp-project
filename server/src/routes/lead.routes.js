const express = require("express");
const { createLead, getLeads, updateLead, deleteLead } = require("../controllers/lead.controller");
const requireAuth = require("../middleware/auth.middleware");
const allowRoles = require("../middleware/role.middleware");
const { ROLES } = require("../utils/constants");

const router = express.Router();

router.use(requireAuth, allowRoles(ROLES.COMPANY_ADMIN));
router.post("/", createLead);
router.get("/", getLeads);
router.put("/:id", updateLead);
router.delete("/:id", deleteLead);

module.exports = router;
