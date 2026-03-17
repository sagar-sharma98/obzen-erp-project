const mongoose = require("mongoose");

const getPagination = (query) => {
  const page = Math.max(Number(query.page) || 1, 1);
  const limit = Math.max(Number(query.limit) || 10, 1);
  const skip = (page - 1) * limit;

  return { page, limit, skip };
};

const buildSearchQuery = (search, fields) => {
  if (!search) {
    return {};
  }

  return {
    $or: fields.map((field) => ({
      [field]: { $regex: search, $options: "i" },
    })),
  };
};

const isValidObjectId = (value) => mongoose.Types.ObjectId.isValid(value);

const createTempPassword = (name = "user") => {
  const cleanName = name.replace(/\s+/g, "").slice(0, 4).toLowerCase() || "user";
  const randomDigits = Math.floor(1000 + Math.random() * 9000);
  return `${cleanName}@${randomDigits}`;
};

const getMonthRange = (month, year) => {
  const startDate = new Date(year, month - 1, 1);
  const endDate = new Date(year, month, 0, 23, 59, 59, 999);
  return { startDate, endDate };
};

module.exports = {
  getPagination,
  buildSearchQuery,
  isValidObjectId,
  createTempPassword,
  getMonthRange,
};
