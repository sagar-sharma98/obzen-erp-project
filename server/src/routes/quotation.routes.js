const express = require("express");
const {
  createQuotation,
  getQuotations,
  updateQuotation,
  deleteQuotation,
  downloadQuotationPdf,
  sendQuotationEmail,
} = require("../controllers/quotation.controller");
const requireAuth = require("../middleware/auth.middleware");
const allowRoles = require("../middleware/role.middleware");
const { ROLES } = require("../utils/constants");

const router = express.Router();

router.use(requireAuth, allowRoles(ROLES.COMPANY_ADMIN));
router.post("/", createQuotation);
router.get("/", getQuotations);
router.put("/:id", updateQuotation);
router.delete("/:id", deleteQuotation);
router.get("/:id/pdf", downloadQuotationPdf);
router.post("/:id/send-email", sendQuotationEmail);

module.exports = router;
