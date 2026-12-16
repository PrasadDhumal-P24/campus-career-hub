const ContactMessage = require("../Model/ContactMessage");

// POST /api/contact
exports.create = async (req, res) => {
    const { name, email, message } = req.body || {};

    for (const value of [name, email, message]) {
        if (typeof value !== "string") {
            return res.status(400).json({ message: "Name, email and message are required" });
        }
    }

    await ContactMessage.create({ name, email, message });
    res.status(201).json({ message: "Thanks! Your message has been received." });
};
