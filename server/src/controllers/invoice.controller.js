const Invoice = require("../models/Invoice");
const asyncHandler = require("../middleware/asyncHandler");
const sendResponse = require("../utils/response");
const { createPdfBuffer } = require("../services/pdf.service");
const { sendMail } = require("../services/email.service");
const { applyCompanyScope } = require("../middleware/companyScope.middleware");
const { getPagination } = require("../utils/helpers");

const calculateTotals = (items = []) => {
  const normalizedItems = items.map((item) => {
    const quantity = Number(item.quantity);
    const unitPrice = Number(item.unitPrice);
    const taxPercent = Number(item.taxPercent || 0);
    const itemSubTotal = quantity * unitPrice;
    const taxValue = (itemSubTotal * taxPercent) / 100;
    const total = Number((itemSubTotal + taxValue).toFixed(2));

    return {
      name: item.name,
      quantity,
      unitPrice,
      taxPercent,
      total,
    };
  });

  const subTotal = normalizedItems.reduce((sum, item) => sum + item.quantity * item.unitPrice, 0);
  const totalAmount = normalizedItems.reduce((sum, item) => sum + item.total, 0);
  const taxTotal = Number((totalAmount - subTotal).toFixed(2));

  return {
    items: normalizedItems,
    subTotal: Number(subTotal.toFixed(2)),
    taxTotal,
    totalAmount: Number(totalAmount.toFixed(2)),
  };
};

const createInvoice = asyncHandler(async (req, res) => {
  const { invoiceNumber, customerName, items, paymentStatus, issuedDate, dueDate } = req.body;

  if (!invoiceNumber || !customerName || !items || !items.length || !issuedDate || !dueDate) {
    return sendResponse(res, 400, "Invoice number, customer name, items, issued date and due date are required");
  }

  const existingInvoice = await Invoice.findOne({
    invoiceNumber,
    companyId: req.user.companyId,
  });

  if (existingInvoice) {
    return sendResponse(res, 400, "Invoice number already exists");
  }

  const totals = calculateTotals(items);
  const invoice = await Invoice.create({
    companyId: req.user.companyId,
    invoiceNumber,
    customerName,
    items: totals.items,
    subTotal: totals.subTotal,
    taxTotal: totals.taxTotal,
    totalAmount: totals.totalAmount,
    paymentStatus: paymentStatus || "Pending",
    issuedDate,
    dueDate,
    createdBy: req.user._id,
  });

  return sendResponse(res, 201, "Invoice created successfully", invoice);
});

const getInvoices = asyncHandler(async (req, res) => {
  const { page, limit, skip } = getPagination(req.query);
  const query = applyCompanyScope({}, req.user);

  const [items, total] = await Promise.all([
    Invoice.find(query).sort({ createdAt: -1 }).skip(skip).limit(limit),
    Invoice.countDocuments(query),
  ]);

  return sendResponse(res, 200, "Invoices fetched successfully", {
    items,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  });
});

const updateInvoice = asyncHandler(async (req, res) => {
  const payload = { ...req.body };
  if (payload.items && payload.items.length) {
    Object.assign(payload, calculateTotals(payload.items));
  }

  const invoice = await Invoice.findOneAndUpdate(
    { _id: req.params.id, ...applyCompanyScope({}, req.user) },
    payload,
    { new: true, runValidators: true }
  );

  if (!invoice) {
    return sendResponse(res, 404, "Invoice not found");
  }

  return sendResponse(res, 200, "Invoice updated successfully", invoice);
});

const deleteInvoice = asyncHandler(async (req, res) => {
  const invoice = await Invoice.findOneAndDelete({
    _id: req.params.id,
    ...applyCompanyScope({}, req.user),
  });

  if (!invoice) {
    return sendResponse(res, 404, "Invoice not found");
  }

  return sendResponse(res, 200, "Invoice deleted successfully");
});

const downloadInvoicePdf = asyncHandler(async (req, res) => {
  const invoice = await Invoice.findOne({
    _id: req.params.id,
    ...applyCompanyScope({}, req.user),
  });

  if (!invoice) {
    return sendResponse(res, 404, "Invoice not found");
  }

  const buffer = await createPdfBuffer(
    "Invoice",
    [
      `Invoice Number: ${invoice.invoiceNumber}`,
      `Customer Name: ${invoice.customerName}`,
      `Payment Status: ${invoice.paymentStatus}`,
    ],
    invoice.items.map(
      (item) =>
        `${item.name} | Qty: ${item.quantity} | Unit Price: ${item.unitPrice} | Tax: ${item.taxPercent}% | Total: ${item.total}`
    ),
    [
      `Sub Total: ${invoice.subTotal}`,
      `Tax Total: ${invoice.taxTotal}`,
      `Grand Total: ${invoice.totalAmount}`,
    ]
  );

  res.setHeader("Content-Type", "application/pdf");
  res.setHeader("Content-Disposition", `attachment; filename=invoice-${invoice.invoiceNumber}.pdf`);
  res.send(buffer);
});

const sendInvoiceEmail = asyncHandler(async (req, res) => {
  const invoice = await Invoice.findOne({
    _id: req.params.id,
    ...applyCompanyScope({}, req.user),
  });

  if (!invoice) {
    return sendResponse(res, 404, "Invoice not found");
  }

  const recipientEmail = req.body.email;
  if (!recipientEmail) {
    return sendResponse(res, 400, "Recipient email is required");
  }

  const buffer = await createPdfBuffer(
    "Invoice",
    [`Customer Name: ${invoice.customerName}`],
    invoice.items.map((item) => `${item.name} - ${item.total}`),
    [`Grand Total: ${invoice.totalAmount}`]
  );

  const result = await sendMail({
    to: recipientEmail,
    subject: "Invoice from Obzen ERP",
    text: "Please find your invoice attached.",
    attachments: [
      {
        filename: "invoice.pdf",
        content: buffer,
      },
    ],
  });

  if (!result.sent) {
    return sendResponse(res, 400, result.message);
  }

  return sendResponse(res, 200, "Invoice email sent successfully");
});

module.exports = {
  createInvoice,
  getInvoices,
  updateInvoice,
  deleteInvoice,
  downloadInvoicePdf,
  sendInvoiceEmail,
};
