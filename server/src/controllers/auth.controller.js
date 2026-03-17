const User = require("../models/User");
const Employee = require("../models/Employee");
const Company = require("../models/Company");
const asyncHandler = require("../middleware/asyncHandler");
const sendResponse = require("../utils/response");
const { comparePassword, createToken, hashPassword } = require("../services/auth.service");
const { ROLES } = require("../utils/constants");

const buildUserResponse = async (user) => {
  const employee = user.employeeId ? await Employee.findById(user.employeeId) : null;

  return {
    id: user._id,
    fullName: user.fullName,
    email: user.email,
    role: user.role,
    companyId: user.companyId,
    employeeId: user.employeeId,
    employeeCode: employee ? employee.employeeCode : "",
  };
};

const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return sendResponse(res, 400, "Email and password are required");
  }

  const user = await User.findOne({ email: email.toLowerCase() });

  if (!user) {
    return sendResponse(res, 401, "Invalid email or password");
  }

  if (!user.isActive) {
    return sendResponse(res, 403, "Your account is inactive");
  }

  const passwordMatches = await comparePassword(password, user.passwordHash);

  if (!passwordMatches) {
    return sendResponse(res, 401, "Invalid email or password");
  }

  const token = createToken(user);

  return sendResponse(res, 200, "Login successful", {
    token,
    user: await buildUserResponse(user),
  });
});

const register = asyncHandler(async (req, res) => {
  const {
    role,
    fullName,
    email,
    password,
    companyName,
    companyEmail,
    address,
    contactNumber,
    gstNumber,
    companyId,
    employeeCode,
    phoneNumber,
    department,
    designation,
    joiningDate,
    salary,
  } = req.body;

  if (!role || !fullName || !email || !password) {
    return sendResponse(res, 400, "Role, full name, email and password are required");
  }

  const normalizedEmail = email.toLowerCase();
  const existingUser = await User.findOne({ email: normalizedEmail });

  if (existingUser) {
    return sendResponse(res, 400, "Email already exists");
  }

  const passwordHash = await hashPassword(password);

  if (role === ROLES.SUPER_ADMIN) {
    const user = await User.create({
      fullName,
      email: normalizedEmail,
      passwordHash,
      role: ROLES.SUPER_ADMIN,
      companyId: null,
      employeeId: null,
    });

    const token = createToken(user);
    return sendResponse(res, 201, "Super Admin account created successfully", {
      token,
      user: await buildUserResponse(user),
    });
  }

  if (role === ROLES.COMPANY_ADMIN) {
    if (!companyName || !companyEmail || !address || !contactNumber) {
      return sendResponse(res, 400, "Company name, company email, address and contact number are required");
    }

    const existingCompany = await Company.findOne({ email: companyEmail.toLowerCase() });
    if (existingCompany) {
      return sendResponse(res, 400, "Company email already exists");
    }

    const user = await User.create({
      fullName,
      email: normalizedEmail,
      passwordHash,
      role: ROLES.COMPANY_ADMIN,
      companyId: null,
    });

    const company = await Company.create({
      name: companyName,
      email: companyEmail.toLowerCase(),
      address,
      contactNumber,
      gstNumber: gstNumber || "",
      adminUserId: user._id,
      createdBy: user._id,
    });

    user.companyId = company._id;
    await user.save();

    const token = createToken(user);
    return sendResponse(res, 201, "Company Admin account created successfully", {
      token,
      user: await buildUserResponse(user),
      company,
    });
  }

  if (role === ROLES.EMPLOYEE) {
    if (!companyId || !employeeCode || !phoneNumber || !department || !designation || !joiningDate || !salary) {
      return sendResponse(
        res,
        400,
        "Company, employee code, phone, department, designation, joining date and salary are required"
      );
    }

    const existingCompany = await Company.findById(companyId);
    if (!existingCompany) {
      return sendResponse(res, 404, "Selected company not found");
    }

    const user = await User.create({
      fullName,
      email: normalizedEmail,
      passwordHash,
      role: ROLES.EMPLOYEE,
      companyId,
    });

    const employee = await Employee.create({
      companyId,
      employeeCode,
      fullName,
      email: normalizedEmail,
      phoneNumber,
      department,
      designation,
      joiningDate,
      salary,
      status: "Active",
      userId: user._id,
    });

    user.employeeId = employee._id;
    await user.save();

    const token = createToken(user);
    return sendResponse(res, 201, "Employee account created successfully", {
      token,
      user: await buildUserResponse(user),
      employee,
    });
  }

  return sendResponse(res, 400, "Invalid role selected");
});

const logout = asyncHandler(async (req, res) => {
  return sendResponse(res, 200, "Logout successful");
});

const getProfile = asyncHandler(async (req, res) => {
  return sendResponse(res, 200, "Profile fetched successfully", {
    user: await buildUserResponse(req.user),
    employee: req.user.employeeId ? await Employee.findById(req.user.employeeId) : null,
  });
});

const getPublicCompanies = asyncHandler(async (req, res) => {
  const companies = await Company.find({}, "name email").sort({ name: 1 });
  return sendResponse(res, 200, "Companies fetched successfully", companies);
});

module.exports = {
  login,
  register,
  logout,
  getProfile,
  getPublicCompanies,
};
