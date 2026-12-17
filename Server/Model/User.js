const mongoose = require("mongoose");

const ROLES = ["student", "recruiter"];

const userSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, "Name is required"],
        trim: true,
        minlength: [2, "Name must be at least 2 characters"],
        maxlength: [80, "Name must be at most 80 characters"]
    },
    email: {
        type: String,
        required: [true, "Email is required"],
        unique: true,
        lowercase: true,
        trim: true,
        maxlength: 120,
        match: [/^\S+@\S+\.\S+$/, "Enter a valid email address"]
    },
    passwordHash: { type: String, required: true, select: false },
    role: {
        type: String,
        required: [true, "Role is required"],
        enum: { values: ROLES, message: "Role must be student or recruiter" }
    },

    // Recruiter
    organisation: { type: String, trim: true, maxlength: 120 },

    // Student profile
    stream: { type: String, trim: true, maxlength: 120 },
    city: { type: String, trim: true, maxlength: 80 },
    skills: { type: String, trim: true, maxlength: 300 }
}, { timestamps: true });

module.exports = mongoose.model("User", userSchema);
module.exports.ROLES = ROLES;
