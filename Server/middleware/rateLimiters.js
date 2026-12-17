const { rateLimit } = require("express-rate-limit");

// Limits are skipped while running automated tests
const make = (options) => rateLimit({
    standardHeaders: true,
    legacyHeaders: false,
    skip: () => process.env.NODE_ENV === "test",
    ...options
});

const apiLimiter = make({
    windowMs: 15 * 60 * 1000,
    limit: 300,
    message: { message: "Too many requests. Please try again later." }
});

// Failed logins only: 10 attempts per 15 minutes per IP
const loginLimiter = make({
    windowMs: 15 * 60 * 1000,
    limit: 10,
    skipSuccessfulRequests: true,
    message: { message: "Too many login attempts. Please try again in 15 minutes." }
});

const registerLimiter = make({
    windowMs: 60 * 60 * 1000,
    limit: 10,
    message: { message: "Too many accounts created from this network. Please try again later." }
});

const contactLimiter = make({
    windowMs: 60 * 60 * 1000,
    limit: 5,
    message: { message: "Too many messages. Please try again later." }
});

module.exports = { apiLimiter, loginLimiter, registerLimiter, contactLimiter };
