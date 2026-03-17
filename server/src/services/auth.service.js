const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const env = require("../config/env");
const User = require("../models/User");
const { ROLES } = require("../utils/constants");

const hashPassword = async (password) => {
  return bcrypt.hash(password, 10);
};

const comparePassword = async (password, hashedPassword) => {
  return bcrypt.compare(password, hashedPassword);
};

const createToken = (user) => {
  return jwt.sign(
    {
      userId: user._id,
      role: user.role,
      companyId: user.companyId,
    },
    env.jwtSecret,
    { expiresIn: "1d" }
  );
};

const seedSuperAdmin = async () => {
  const existingSuperAdmin = await User.findOne({ role: ROLES.SUPER_ADMIN });

  if (existingSuperAdmin) {
    return existingSuperAdmin;
  }

  const passwordHash = await hashPassword(env.superAdmin.password);

  const user = await User.create({
    fullName: env.superAdmin.fullName,
    email: env.superAdmin.email,
    passwordHash,
    role: ROLES.SUPER_ADMIN,
    companyId: null,
    employeeId: null,
  });

  console.log(`Seeded super admin: ${env.superAdmin.email}`);
  return user;
};

module.exports = {
  hashPassword,
  comparePassword,
  createToken,
  seedSuperAdmin,
};
