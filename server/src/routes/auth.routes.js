const express = require("express");
const { login, register, logout, getProfile, getPublicCompanies } = require("../controllers/auth.controller");
const requireAuth = require("../middleware/auth.middleware");

const router = express.Router();

router.post("/login", login);
router.post("/register", register);
router.get("/register/companies", getPublicCompanies);
router.post("/logout", requireAuth, logout);
router.get("/me", requireAuth, getProfile);

module.exports = router;
