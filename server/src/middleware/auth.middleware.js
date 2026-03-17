const jwt = require("jsonwebtoken");
const env = require("../config/env");
const User = require("../models/User");
const sendResponse = require("../utils/response");

const requireAuth = async (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return sendResponse(res, 401, "Unauthorized access");
  }

  const token = authHeader.split(" ")[1];

  try {
    const decoded = jwt.verify(token, env.jwtSecret);
    const user = await User.findById(decoded.userId).select("-passwordHash");

    if (!user || !user.isActive) {
      return sendResponse(res, 401, "User is not active");
    }

    req.user = user;
    next();
  } catch (error) {
    return sendResponse(res, 401, "Invalid or expired token");
  }
};

module.exports = requireAuth;
