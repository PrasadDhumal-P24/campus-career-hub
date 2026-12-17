const express = require("express");
const controller = require("../controllers/authController");
const { requireAuth } = require("../middleware/auth");
const { loginLimiter, registerLimiter } = require("../middleware/rateLimiters");

const router = express.Router();

router.post("/register", registerLimiter, controller.register);
router.post("/login", loginLimiter, controller.login);
router.get("/me", requireAuth, controller.me);
router.patch("/me", requireAuth, controller.updateMe);

module.exports = router;
