const Opportunity = require("../Model/Opportunity");
const SavedOpportunity = require("../Model/SavedOpportunity");

const REQUIRED_FIELDS = ["title", "company", "type"];
const OPTIONAL_FIELDS = [
    "location", "deadline", "link", "domain", "mode", "pay", "eligibility", "description"
];
const ALLOWED_FIELDS = [...REQUIRED_FIELDS, ...OPTIONAL_FIELDS];
const PUBLIC_FIELDS = "-__v -createdBy";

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

// GET /api/opportunities
// Filters: type, domain, mode, location, q. Paging: page (default 1), limit (default 12, max 50)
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

    const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 12, 1), 50);
    const requestedPage = Math.max(parseInt(req.query.page, 10) || 1, 1);

    const total = await Opportunity.countDocuments(filter);
    const pages = Math.max(Math.ceil(total / limit), 1);
    const page = Math.min(requestedPage, pages);

    const opportunities = await Opportunity.find(filter)
        .select(PUBLIC_FIELDS)
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean();

    res.status(200).json({ count: opportunities.length, total, page, pages, limit, opportunities });
};

// GET /api/opportunities/filters  (values for the filter dropdowns)
exports.filters = async (req, res) => {
    const locations = (await Opportunity.distinct("location"))
        .filter((value) => value && value !== "Not specified")
        .sort((a, b) => a.localeCompare(b));
    res.status(200).json({ locations });
};

// GET /api/opportunities/mine  (recruiter: own listings)
exports.mine = async (req, res) => {
    const opportunities = await Opportunity.find({ createdBy: req.user.id })
        .select("-__v")
        .sort({ createdAt: -1 })
        .limit(200)
        .lean();
    res.status(200).json({ count: opportunities.length, opportunities });
};

// GET /api/opportunities/:id
exports.getOne = async (req, res) => {
    const opportunity = await Opportunity.findById(req.params.id).select(PUBLIC_FIELDS).lean();
    if (!opportunity) return res.status(404).json({ message: "Opportunity not found" });
    res.status(200).json({ opportunity });
};

// POST /api/opportunities  (recruiter)
exports.create = async (req, res) => {
    const { set } = pickFields(req.body);
    const opportunity = await Opportunity.create({ ...set, createdBy: req.user.id });

    res.status(201).json({
        message: "Opportunity saved successfully!",
        opportunity
    });
};

// Returns 404 if missing, 403 if the listing belongs to someone else
async function findOwned(req, res) {
    const existing = await Opportunity.findById(req.params.id).lean();
    if (!existing) {
        res.status(404).json({ message: "Opportunity not found" });
        return null;
    }
    if (!existing.createdBy || String(existing.createdBy) !== req.user.id) {
        res.status(403).json({ message: "You can only modify your own listings" });
        return null;
    }
    return existing;
}

// PATCH /api/opportunities/:id  (owner)
exports.update = async (req, res) => {
    const { set, unset } = pickFields(req.body);

    if (Object.keys(set).length === 0 && Object.keys(unset).length === 0) {
        return res.status(400).json({ message: "No valid fields provided for update" });
    }
    if (!(await findOwned(req, res))) return;

    const update = {};
    if (Object.keys(set).length) update.$set = set;
    if (Object.keys(unset).length) update.$unset = unset;

    const opportunity = await Opportunity.findOneAndUpdate(
        { _id: req.params.id, createdBy: req.user.id },
        update,
        { new: true, runValidators: true }
    );
    if (!opportunity) return res.status(404).json({ message: "Opportunity not found" });

    res.status(200).json({
        message: "Opportunity updated successfully",
        opportunity
    });
};

// DELETE /api/opportunities/:id  (owner)
exports.remove = async (req, res) => {
    if (!(await findOwned(req, res))) return;

    const opportunity = await Opportunity.findOneAndDelete({ _id: req.params.id, createdBy: req.user.id });
    if (!opportunity) return res.status(404).json({ message: "Opportunity not found" });

    await SavedOpportunity.deleteMany({ opportunity: req.params.id });

    res.status(200).json({
        message: "Opportunity deleted successfully",
        opportunity
    });
};
