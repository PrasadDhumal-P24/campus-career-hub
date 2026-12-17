const jwt = require("jsonwebtoken");

function getSecret() {
    const secret = process.env.JWT_SECRET;
    if (!secret || secret.length < 16) {
        throw new Error("JWT_SECRET is missing or too short (use at least 16 characters). Add it to Server/.env");
    }
    return secret;
}

function signToken(user) {
    return jwt.sign({ sub: String(user._id), role: user.role }, getSecret(), {
        expiresIn: process.env.JWT_EXPIRES_IN || "7d"
    });
}

function verifyToken(token) {
    return jwt.verify(token, getSecret());
}

module.exports = { getSecret, signToken, verifyToken };
