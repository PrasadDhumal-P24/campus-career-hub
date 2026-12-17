const express = require("express");
const controller = require("../controllers/contactController");
const { contactLimiter } = require("../middleware/rateLimiters");

const router = express.Router();

router.post("/", contactLimiter, controller.create);

module.exports = router;
