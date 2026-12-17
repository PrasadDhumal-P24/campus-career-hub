// Rejects malformed ids before they reach the database.
// Usage: validateObjectId() for :id, validateObjectId("opportunityId") for other names
module.exports = (param = "id") => (req, res, next) => {
    if (!/^[a-f\d]{24}$/i.test(req.params[param])) {
        return res.status(400).json({ message: "Invalid id" });
    }
    next();
};
