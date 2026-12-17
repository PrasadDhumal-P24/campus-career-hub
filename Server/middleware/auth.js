const User = require("../Model/User");
const { verifyToken } = require("../utils/token");

function unauthorized(res, message) {
    return res.status(401).json({ message });
}

// Requires a valid "Authorization: Bearer <token>" header
async function requireAuth(req, res, next) {
    const [scheme, token] = (req.headers.authorization || "").split(" ");
    if (scheme !== "Bearer" || !token) return unauthorized(res, "Authentication required");

    let payload;
    try {
        payload = verifyToken(token);
    } catch {
        return unauthorized(res, "Invalid or expired token");
    }

    const user = await User.findById(payload.sub).lean();
    if (!user) return unauthorized(res, "Account no longer exists");

    req.user = { id: String(user._id), role: user.role };
    next();
}

// Use after requireAuth: requireRole("recruiter")
const requireRole = (...roles) => (req, res, next) => {
    if (!roles.includes(req.user.role)) {
        return res.status(403).json({ message: "You do not have permission to do this" });
    }
    next();
};

module.exports = { requireAuth, requireRole };
