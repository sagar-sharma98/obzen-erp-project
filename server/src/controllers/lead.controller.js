const Lead = require("../models/Lead");
const asyncHandler = require("../middleware/asyncHandler");
const sendResponse = require("../utils/response");
const { applyCompanyScope } = require("../middleware/companyScope.middleware");
const { buildSearchQuery, getPagination } = require("../utils/helpers");

const createLead = asyncHandler(async (req, res) => {
  const { customerName, companyName, phoneNumber, email, leadSource, leadStatus, notes } = req.body;

  if (!customerName || !companyName || !phoneNumber || !email || !leadSource) {
    return sendResponse(res, 400, "Please fill all required lead details");
  }

  const lead = await Lead.create({
    companyId: req.user.companyId,
    customerName,
    companyName,
    phoneNumber,
    email: email.toLowerCase(),
    leadSource,
    leadStatus: leadStatus || "New",
    notes: notes || "",
    createdBy: req.user._id,
  });

  return sendResponse(res, 201, "Lead created successfully", lead);
});

const getLeads = asyncHandler(async (req, res) => {
  const { page, limit, skip } = getPagination(req.query);
  const query = applyCompanyScope(
    buildSearchQuery(req.query.search, ["customerName", "companyName", "email", "leadSource"]),
    req.user
  );

  if (req.query.leadStatus) {
    query.leadStatus = req.query.leadStatus;
  }

  const [items, total] = await Promise.all([
    Lead.find(query).sort({ createdAt: -1 }).skip(skip).limit(limit),
    Lead.countDocuments(query),
  ]);

  return sendResponse(res, 200, "Leads fetched successfully", {
    items,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  });
});

const updateLead = asyncHandler(async (req, res) => {
  const lead = await Lead.findOneAndUpdate(
    { _id: req.params.id, ...applyCompanyScope({}, req.user) },
    req.body,
    { new: true, runValidators: true }
  );

  if (!lead) {
    return sendResponse(res, 404, "Lead not found");
  }

  return sendResponse(res, 200, "Lead updated successfully", lead);
});

const deleteLead = asyncHandler(async (req, res) => {
  const lead = await Lead.findOneAndDelete({
    _id: req.params.id,
    ...applyCompanyScope({}, req.user),
  });

  if (!lead) {
    return sendResponse(res, 404, "Lead not found");
  }

  return sendResponse(res, 200, "Lead deleted successfully");
});

module.exports = {
  createLead,
  getLeads,
  updateLead,
  deleteLead,
};
