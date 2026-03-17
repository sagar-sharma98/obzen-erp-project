const sendResponse = require("../utils/response");

const errorMiddleware = (error, req, res, next) => {
  console.error(error);

  if (res.headersSent) {
    return next(error);
  }

  if (error.code === 11000) {
    return sendResponse(res, 400, "This record already exists");
  }

  return sendResponse(res, error.statusCode || 500, error.message || "Something went wrong");
};

module.exports = errorMiddleware;
