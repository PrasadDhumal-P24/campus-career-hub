const mongoose = require("mongoose");

const TYPES = ["Internship", "Full-time", "Part-time"];
const MODES = ["On-site", "Remote", "Hybrid"];
const DOMAINS = [
    "Software & IT", "Data", "Design", "Marketing", "Finance & Accounts",
    "Sales", "HR", "Content & Media", "Teaching", "Operations"
];

const opportunitySchema = new mongoose.Schema({
    title: {
        type: String,
        required: [true, "Title is required"],
        trim: true,
        minlength: [3, "Title must be at least 3 characters"],
        maxlength: [120, "Title must be at most 120 characters"]
    },

    company: {
        type: String,
        required: [true, "Company name is required"],
        trim: true,
        maxlength: [120, "Company name must be at most 120 characters"]
    },

    type: {
        type: String,
        required: [true, "Opportunity type is required"],
        enum: { values: TYPES, message: "Type must be Internship, Full-time or Part-time" }
    },

    location: {
        type: String,
        default: "Not specified",
        trim: true,
        maxlength: 120
    },

    deadline: {
        type: Date
    },

    link: {
        type: String,
        trim: true,
        maxlength: 500,
        validate: {
            validator: (value) => !value || /^https?:\/\/\S+$/i.test(value),
            message: "Application link must start with http:// or https://"
        }
    },

    // Optional fields (older records without them stay valid)
    domain: { type: String, enum: { values: DOMAINS, message: "Unknown domain" } },
    mode: { type: String, enum: { values: MODES, message: "Mode must be On-site, Remote or Hybrid" } },
    pay: { type: String, trim: true, maxlength: 80 },
    eligibility: { type: String, trim: true, maxlength: 300 },
    description: { type: String, trim: true, maxlength: 2000 },

    // Recruiter who created the listing (set by the server, never by the client)
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", index: true },

    // Set only by the seed script, never by the public API
    isDemo: { type: Boolean, default: false }
}, {
    timestamps: true
});

opportunitySchema.index({ createdAt: -1 });
opportunitySchema.index({ type: 1, domain: 1 });

const Opportunity = mongoose.model("Opportunity", opportunitySchema);

module.exports = Opportunity;
module.exports.TYPES = TYPES;
module.exports.MODES = MODES;
module.exports.DOMAINS = DOMAINS;
