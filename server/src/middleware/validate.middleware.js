const sendResponse = require("../utils/response");

const validateRequired = (requiredFields) => {
  return (req, res, next) => {
    const missingFields = requiredFields.filter((field) => {
      const value = req.body[field];
      return value === undefined || value === null || value === "";
    });

    if (missingFields.length) {
      return sendResponse(res, 400, `Missing required fields: ${missingFields.join(", ")}`);
    }

    next();
  };
};

module.exports = {
  validateRequired,
};
