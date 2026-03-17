const Quotation = require("../models/Quotation");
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

const createQuotation = asyncHandler(async (req, res) => {
  const { customerName, items, validityDate, status } = req.body;

  if (!customerName || !items || !items.length || !validityDate) {
    return sendResponse(res, 400, "Customer name, items and validity date are required");
  }

  const totals = calculateTotals(items);
  const quotation = await Quotation.create({
    companyId: req.user.companyId,
    customerName,
    items: totals.items,
    subTotal: totals.subTotal,
    taxTotal: totals.taxTotal,
    totalAmount: totals.totalAmount,
    validityDate,
    status: status || "Draft",
    createdBy: req.user._id,
  });

  return sendResponse(res, 201, "Quotation created successfully", quotation);
});

const getQuotations = asyncHandler(async (req, res) => {
  const { page, limit, skip } = getPagination(req.query);
  const query = applyCompanyScope({}, req.user);

  const [items, total] = await Promise.all([
    Quotation.find(query).sort({ createdAt: -1 }).skip(skip).limit(limit),
    Quotation.countDocuments(query),
  ]);

  return sendResponse(res, 200, "Quotations fetched successfully", {
    items,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  });
});

const updateQuotation = asyncHandler(async (req, res) => {
  const payload = { ...req.body };
  if (payload.items && payload.items.length) {
    Object.assign(payload, calculateTotals(payload.items));
  }

  const quotation = await Quotation.findOneAndUpdate(
    { _id: req.params.id, ...applyCompanyScope({}, req.user) },
    payload,
    { new: true, runValidators: true }
  );

  if (!quotation) {
    return sendResponse(res, 404, "Quotation not found");
  }

  return sendResponse(res, 200, "Quotation updated successfully", quotation);
});

const deleteQuotation = asyncHandler(async (req, res) => {
  const quotation = await Quotation.findOneAndDelete({
    _id: req.params.id,
    ...applyCompanyScope({}, req.user),
  });

  if (!quotation) {
    return sendResponse(res, 404, "Quotation not found");
  }

  return sendResponse(res, 200, "Quotation deleted successfully");
});

const downloadQuotationPdf = asyncHandler(async (req, res) => {
  const quotation = await Quotation.findOne({
    _id: req.params.id,
    ...applyCompanyScope({}, req.user),
  });

  if (!quotation) {
    return sendResponse(res, 404, "Quotation not found");
  }

  const buffer = await createPdfBuffer(
    "Quotation",
    [
      `Customer Name: ${quotation.customerName}`,
      `Validity Date: ${new Date(quotation.validityDate).toLocaleDateString()}`,
      `Status: ${quotation.status}`,
    ],
    quotation.items.map(
      (item) =>
        `${item.name} | Qty: ${item.quantity} | Unit Price: ${item.unitPrice} | Tax: ${item.taxPercent}% | Total: ${item.total}`
    ),
    [
      `Sub Total: ${quotation.subTotal}`,
      `Tax Total: ${quotation.taxTotal}`,
      `Grand Total: ${quotation.totalAmount}`,
    ]
  );

  res.setHeader("Content-Type", "application/pdf");
  res.setHeader("Content-Disposition", `attachment; filename=quotation-${quotation._id}.pdf`);
  res.send(buffer);
});

const sendQuotationEmail = asyncHandler(async (req, res) => {
  const quotation = await Quotation.findOne({
    _id: req.params.id,
    ...applyCompanyScope({}, req.user),
  });

  if (!quotation) {
    return sendResponse(res, 404, "Quotation not found");
  }

  const recipientEmail = req.body.email;
  if (!recipientEmail) {
    return sendResponse(res, 400, "Recipient email is required");
  }

  const buffer = await createPdfBuffer(
    "Quotation",
    [`Customer Name: ${quotation.customerName}`],
    quotation.items.map((item) => `${item.name} - ${item.total}`),
    [`Grand Total: ${quotation.totalAmount}`]
  );

  const result = await sendMail({
    to: recipientEmail,
    subject: "Quotation from Obzen ERP",
    text: "Please find your quotation attached.",
    attachments: [
      {
        filename: "quotation.pdf",
        content: buffer,
      },
    ],
  });

  if (!result.sent) {
    return sendResponse(res, 400, result.message);
  }

  return sendResponse(res, 200, "Quotation email sent successfully");
});

module.exports = {
  createQuotation,
  getQuotations,
  updateQuotation,
  deleteQuotation,
  downloadQuotationPdf,
  sendQuotationEmail,
};
