const bcrypt = require("bcryptjs");
const User = require("../Model/User");
const { signToken } = require("../utils/token");

const EMAIL_PATTERN = /^\S+@\S+\.\S+$/;
// 8 to 72 characters (bcrypt ignores everything after 72 bytes), one letter and one number
const PASSWORD_PATTERN = /^(?=.*[A-Za-z])(?=.*\d).{8,72}$/;
const BAD_LOGIN = "Invalid email or password";

// Compared when the email is unknown so response time does not reveal which emails exist
const DUMMY_HASH = bcrypt.hashSync("not-a-real-password-1", 10);

const fail = (status, message) => Object.assign(new Error(message), { status });
const isText = (value) => typeof value === "string";

function publicUser(user) {
    return {
        id: String(user._id),
        role: user.role,
        name: user.name,
        email: user.email,
        organisation: user.organisation || "",
        stream: user.stream || "",
        city: user.city || "",
        skills: user.skills || ""
    };
}

// POST /api/auth/register
exports.register = async (req, res) => {
    const { role, name, email, password, organisation } = req.body || {};

    if (![role, name, email, password].every(isText)) throw fail(400, "Role, name, email and password are required");
    if (!["student", "recruiter"].includes(role)) throw fail(400, "Role must be student or recruiter");
    if (name.trim().length < 2) throw fail(400, "Name must be at least 2 characters");
    if (!EMAIL_PATTERN.test(email.trim())) throw fail(400, "Enter a valid email address");
    if (!PASSWORD_PATTERN.test(password)) throw fail(400, "Password must be 8-72 characters with at least one letter and one number");
    if (role === "recruiter" && !(isText(organisation) && organisation.trim().length >= 2)) {
        throw fail(400, "Organisation name is required for recruiters");
    }

    const user = await User.create({
        role,
        name,
        email,
        organisation: role === "recruiter" ? organisation : undefined,
        passwordHash: await bcrypt.hash(password, 10)
    });

    res.status(201).json({ message: "Account created", user: publicUser(user), token: signToken(user) });
};

// POST /api/auth/login
exports.login = async (req, res) => {
    const { role, email, password } = req.body || {};
    if (![email, password].every(isText)) throw fail(400, "Email and password are required");

    const user = await User.findOne({ email: email.trim().toLowerCase() }).select("+passwordHash");
    const matches = await bcrypt.compare(password, user?.passwordHash || DUMMY_HASH);

    // Same message for wrong email, wrong password and wrong role
    if (!user || !matches || (role && user.role !== role)) throw fail(401, BAD_LOGIN);

    res.status(200).json({ message: "Login successful", user: publicUser(user), token: signToken(user) });
};

// GET /api/auth/me
exports.me = async (req, res) => {
    const user = await User.findById(req.user.id).lean();
    res.status(200).json({ user: publicUser(user) });
};

// PATCH /api/auth/me  (students: name, stream, city, skills. recruiters: name, organisation)
exports.updateMe = async (req, res) => {
    const allowed = req.user.role === "student" ? ["name", "stream", "city", "skills"] : ["name", "organisation"];
    const set = {};

    for (const field of allowed) {
        const value = req.body?.[field];
        if (value === undefined) continue;
        if (!isText(value)) throw fail(400, `${field} must be text`);
        set[field] = value.trim();
    }

    if (Object.keys(set).length === 0) throw fail(400, "No valid fields provided for update");
    if (set.name !== undefined && set.name.length < 2) throw fail(400, "Name must be at least 2 characters");
    if (set.organisation !== undefined && set.organisation.length < 2) throw fail(400, "Organisation name must be at least 2 characters");

    const user = await User.findByIdAndUpdate(req.user.id, { $set: set }, { new: true, runValidators: true }).lean();
    res.status(200).json({ message: "Profile updated", user: publicUser(user) });
};
