const Opportunity = require("../Model/Opportunity");
const SavedOpportunity = require("../Model/SavedOpportunity");

// GET /api/saved/ids  (used to show Saved state on cards)
exports.ids = async (req, res) => {
    const saved = await SavedOpportunity.find({ student: req.user.id }).select("opportunity").lean();
    res.status(200).json({ ids: saved.map((item) => String(item.opportunity)) });
};

// GET /api/saved
exports.list = async (req, res) => {
    const saved = await SavedOpportunity.find({ student: req.user.id })
        .sort({ createdAt: -1 })
        .limit(200)
        .populate({ path: "opportunity", select: "-__v -createdBy" })
        .lean();

    // A populated opportunity is null if the listing was deleted in the meantime
    const opportunities = saved.map((item) => item.opportunity).filter(Boolean);
    res.status(200).json({ count: opportunities.length, opportunities });
};

// POST /api/saved/:opportunityId  (safe to call twice)
exports.add = async (req, res) => {
    const { opportunityId } = req.params;

    if (!(await Opportunity.exists({ _id: opportunityId }))) {
        return res.status(404).json({ message: "Opportunity not found" });
    }

    await SavedOpportunity.updateOne(
        { student: req.user.id, opportunity: opportunityId },
        { $setOnInsert: { student: req.user.id, opportunity: opportunityId } },
        { upsert: true }
    );
    res.status(201).json({ message: "Opportunity saved", opportunityId });
};

// DELETE /api/saved/:opportunityId
exports.remove = async (req, res) => {
    await SavedOpportunity.deleteOne({ student: req.user.id, opportunity: req.params.opportunityId });
    res.status(200).json({ message: "Removed from saved", opportunityId: req.params.opportunityId });
};
