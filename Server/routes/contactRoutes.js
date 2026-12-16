const express = require("express");
const rateLimit = require("express-rate-limit");
const controller = require("../controllers/contactController");

const router = express.Router();

const contactLimiter = rateLimit({
    windowMs: 60 * 60 * 1000,
    limit: 5,
    standardHeaders: true,
    legacyHeaders: false,
    message: { message: "Too many messages. Please try again later." }
});

router.post("/", contactLimiter, controller.create);

module.exports = router;
