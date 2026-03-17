const sendResponse = require("../utils/response");
const { ROLES } = require("../utils/constants");

const applyCompanyScope = (query = {}, user) => {
  if (user.role === ROLES.SUPER_ADMIN) {
    return query;
  }

  return {
    ...query,
    companyId: user.companyId,
  };
};

const ensureSameCompany = (companyId, user) => {
  if (user.role === ROLES.SUPER_ADMIN) {
    return true;
  }

  return String(companyId) === String(user.companyId);
};

const employeeOwnsRecord = (employeeUserId, user) => {
  return String(employeeUserId) === String(user._id);
};

const rejectOtherCompanyAccess = (companyId, user, res) => {
  if (!ensureSameCompany(companyId, user)) {
    return sendResponse(res, 403, "You can only manage your company data");
  }

  return null;
};

module.exports = {
  applyCompanyScope,
  ensureSameCompany,
  employeeOwnsRecord,
  rejectOtherCompanyAccess,
};
