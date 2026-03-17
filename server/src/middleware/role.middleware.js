const sendResponse = require("../utils/response");

const allowRoles = (...roles) => {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return sendResponse(res, 403, "You do not have permission to access this resource");
    }

    next();
  };
};

module.exports = allowRoles;
