const express = require("express");
const {
  createInvoice,
  getInvoices,
  updateInvoice,
  deleteInvoice,
  downloadInvoicePdf,
  sendInvoiceEmail,
} = require("../controllers/invoice.controller");
const requireAuth = require("../middleware/auth.middleware");
const allowRoles = require("../middleware/role.middleware");
const { ROLES } = require("../utils/constants");

const router = express.Router();

router.use(requireAuth, allowRoles(ROLES.COMPANY_ADMIN));
router.post("/", createInvoice);
router.get("/", getInvoices);
router.put("/:id", updateInvoice);
router.delete("/:id", deleteInvoice);
router.get("/:id/pdf", downloadInvoicePdf);
router.post("/:id/send-email", sendInvoiceEmail);

module.exports = router;
