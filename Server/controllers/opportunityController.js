const Opportunity = require("../Model/Opportunity");

const REQUIRED_FIELDS = ["title", "company", "type"];
const OPTIONAL_FIELDS = [
    "location", "deadline", "link", "domain", "mode", "pay", "eligibility", "description"
];
const ALLOWED_FIELDS = [...REQUIRED_FIELDS, ...OPTIONAL_FIELDS];

function badRequest(message) {
    const error = new Error(message);
    error.status = 400;
    return error;
}

const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// Whitelists fields, trims text and turns empty optional values into "unset".
function pickFields(body = {}) {
    const set = {};
    const unset = {};

    for (const field of ALLOWED_FIELDS) {
        if (body[field] === undefined) continue;

        const value = body[field];
        if (value !== null && typeof value !== "string") {
            throw badRequest(`${field} must be text`);
        }

        const trimmed = typeof value === "string" ? value.trim() : value;
        const isEmpty = trimmed === null || trimmed === "";

        if (isEmpty && OPTIONAL_FIELDS.includes(field)) {
            unset[field] = "";
        } else {
            set[field] = trimmed;
        }
    }
    return { set, unset };
}

// GET /api/opportunities  (optional filters: type, domain, mode, location, q, limit)
exports.list = async (req, res) => {
    const filter = {};

    for (const key of ["type", "domain", "mode"]) {
        const value = req.query[key];
        if (typeof value === "string" && value) filter[key] = value;
    }
    if (typeof req.query.location === "string" && req.query.location) {
        filter.location = new RegExp(`^${escapeRegex(req.query.location)}$`, "i");
    }
    if (typeof req.query.q === "string" && req.query.q.trim()) {
        const pattern = new RegExp(escapeRegex(req.query.q.trim()), "i");
        filter.$or = [{ title: pattern }, { company: pattern }, { location: pattern }];
    }

    const limit = Math.min(parseInt(req.query.limit, 10) || 500, 500);
    const opportunities = await Opportunity.find(filter).sort({ createdAt: -1 }).limit(limit).lean();

    res.status(200).json({ count: opportunities.length, opportunities });
};

// GET /api/opportunities/:id
exports.getOne = async (req, res) => {
    const opportunity = await Opportunity.findById(req.params.id).lean();
    if (!opportunity) return res.status(404).json({ message: "Opportunity not found" });
    res.status(200).json({ opportunity });
};

// POST /api/opportunities
exports.create = async (req, res) => {
    const { set } = pickFields(req.body);
    const opportunity = await Opportunity.create(set);

    res.status(201).json({
        message: "Opportunity saved successfully!",
        opportunity
    });
};

// PATCH /api/opportunities/:id
exports.update = async (req, res) => {
    const { set, unset } = pickFields(req.body);

    if (Object.keys(set).length === 0 && Object.keys(unset).length === 0) {
        return res.status(400).json({ message: "No valid fields provided for update" });
    }

    const update = {};
    if (Object.keys(set).length) update.$set = set;
    if (Object.keys(unset).length) update.$unset = unset;

    const opportunity = await Opportunity.findByIdAndUpdate(req.params.id, update, {
        new: true,
        runValidators: true
    });

    if (!opportunity) return res.status(404).json({ message: "Opportunity not found" });

    res.status(200).json({
        message: "Opportunity updated successfully",
        opportunity
    });
};

// DELETE /api/opportunities/:id
exports.remove = async (req, res) => {
    const opportunity = await Opportunity.findByIdAndDelete(req.params.id);
    if (!opportunity) return res.status(404).json({ message: "Opportunity not found" });

    res.status(200).json({
        message: "Opportunity deleted successfully",
        opportunity
    });
};
